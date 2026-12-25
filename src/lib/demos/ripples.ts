import { MercatorCoordinate, type CustomLayerInterface, type Map } from 'maplibre-gl';
import { createProgram, createVertexArray } from './gl';
import { watchOnScreen } from './on-screen';

export interface RippleParams {
	/** Ripple periods per second. Zero pauses the animation. */
	speed: number;
	/** How many rings are visible at once. */
	rings: number;
	/** Ring colour as [r, g, b], each 0..1. */
	color: [number, number, number];
	/** Whether the radius is a distance on the ground or a size on screen. */
	sizing: 'ground' | 'screen';
}

export interface RippleLayer extends CustomLayerInterface {
	setParams(params: Partial<RippleParams>): void;
}

const vertexSource = `#version 300 es
uniform mat4 u_matrix;
uniform float u_radius; // in mercator units
in vec2 a_center;       // per ripple: where it is
in vec2 a_corner;       // per vertex: which corner of its quad, -1..1
out vec2 v_corner;

void main() {
	v_corner = a_corner;
	gl_Position = u_matrix * vec4(a_center + a_corner * u_radius, 0.0, 1.0);
}`;

const fragmentSource = `#version 300 es
precision highp float;
uniform float u_phase; // 0..1, how far the rings have travelled
uniform float u_rings;
uniform vec3 u_color;
in vec2 v_corner;
out vec4 fragColor;

void main() {
	float distance = length(v_corner);
	if (distance > 1.0) discard;
	float wave = fract(distance * u_rings - u_phase);
	float ring = smoothstep(0.0, 0.15, wave) * smoothstep(0.5, 0.15, wave);
	float alpha = ring * (1.0 - distance);
	fragColor = vec4(u_color * alpha, alpha);
}`;

const cities: [number, number][] = [
	[139.69, 35.69], // Tokyo
	[141.35, 43.06], // Sapporo
	[126.98, 37.57], // Seoul
	[121.47, 31.23], // Shanghai
	[114.17, 22.32] // Hong Kong
];

export function createRippleLayer(initial: RippleParams): RippleLayer {
	const params = { ...initial };
	let map: Map;
	let program: WebGLProgram;
	let quads: ReturnType<typeof createVertexArray>;
	let uniforms: Record<string, WebGLUniformLocation | null>;
	let onScreen: ReturnType<typeof watchOnScreen>;
	const matrix = new Float32Array(16);

	// The layer's own clock. Accumulating it, instead of sending the wall
	// clock to the shader, is what lets speed changes and pauses be seamless.
	let phase = 0;
	let lastTime: number | undefined;

	return {
		id: 'ripples',
		type: 'custom',

		setParams(next) {
			Object.assign(params, next);
			map?.triggerRepaint(); // the picture depends on params, so a change needs a frame
		},

		onAdd(addedMap, gl) {
			map = addedMap;
			onScreen = watchOnScreen(map);
			program = createProgram(gl, vertexSource, fragmentSource);
			// Looking a uniform up by name is a string search: do it once, not per frame
			uniforms = Object.fromEntries(
				['u_matrix', 'u_radius', 'u_phase', 'u_rings', 'u_color'].map((name) => [
					name,
					gl.getUniformLocation(program, name)
				])
			);

			// Two triangles per city
			const corners = [-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1];
			const centers = cities.map((lngLat) => MercatorCoordinate.fromLngLat(lngLat));
			quads = createVertexArray(gl, program, {
				a_center: {
					data: new Float32Array(centers.flatMap((c) => Array(6).fill([c.x, c.y]).flat())),
					size: 2
				},
				a_corner: { data: new Float32Array(cities.flatMap(() => corners)), size: 2 }
			});
		},

		render(gl, args) {
			// 1. The clock
			const now = performance.now();
			const elapsed = lastTime === undefined ? 0 : (now - lastTime) / 1000;
			lastTime = now;
			// Keep the phase in 0..1: a float32 that only grows loses its fraction
			phase = (phase + elapsed * params.speed) % 1;

			// 2. The camera
			matrix.set(args.defaultProjectionData.mainMatrix);
			// One CSS pixel in mercator units is 1 / (512 * 2^zoom)
			const radius =
				params.sizing === 'ground' ? 0.012 : 60 / (512 * 2 ** map.getZoom());

			gl.useProgram(program);
			gl.uniformMatrix4fv(uniforms.u_matrix, false, matrix);
			gl.uniform1f(uniforms.u_radius, radius);
			gl.uniform1f(uniforms.u_phase, phase);
			// 3. Your own parameters
			gl.uniform1f(uniforms.u_rings, params.rings);
			gl.uniform3fv(uniforms.u_color, params.color);

			gl.bindVertexArray(quads.vao);
			gl.drawArrays(gl.TRIANGLES, 0, cities.length * 6);
			gl.bindVertexArray(null);

			if (params.speed > 0 && onScreen.visible) {
				map.triggerRepaint();
			} else {
				// paused, or scrolled out of view: do not count the gap as elapsed time
				lastTime = undefined;
			}
		},

		onRemove(_map, gl) {
			onScreen.stop();
			gl.deleteProgram(program);
			quads.destroy();
		}
	};
}
