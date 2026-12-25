import { MercatorCoordinate, type CustomLayerInterface, type Map } from 'maplibre-gl';
import { createProgram, createVertexArray } from './gl';
import { watchOnScreen } from './on-screen';

export type RepaintMode = 'none' | 'continuous' | 'throttled';

export interface RadarLayer extends CustomLayerInterface {
	/** How the layer asks for its next frame. */
	setMode(mode: RepaintMode): void;
	/** How many times render() has run. */
	readonly frames: number;
}

const vertexSource = `#version 300 es
uniform mat4 u_matrix;
uniform vec2 u_center;
in vec2 a_corner;
out vec2 v_corner;

void main() {
	v_corner = a_corner;
	gl_Position = u_matrix * vec4(u_center + a_corner * 0.03, 0.0, 1.0);
}`;

const fragmentSource = `#version 300 es
precision mediump float;
uniform float u_turn; // 0..1, one turn of the sweep
in vec2 v_corner;
out vec4 fragColor;

void main() {
	float distance = length(v_corner);
	if (distance > 1.0) discard;
	float angle = atan(v_corner.y, v_corner.x) / 6.2831853 + 0.5;
	float sweep = fract(angle - u_turn);          // 1 right behind the hand, 0 a turn later
	float alpha = 0.15 + 0.7 * pow(sweep, 3.0);
	fragColor = vec4(vec3(0.1, 0.55, 0.3) * alpha, alpha);
}`;

const THROTTLED_FPS = 10;

/** A radar sweep that turns once every four seconds, if it gets the frames for it. */
export function createRadarLayer(): RadarLayer {
	let map: Map;
	let program: WebGLProgram;
	let quad: ReturnType<typeof createVertexArray>;
	let mode: RepaintMode = 'none';
	let frames = 0;
	let timer: ReturnType<typeof setTimeout> | undefined;
	let onScreen: ReturnType<typeof watchOnScreen>;
	const center = MercatorCoordinate.fromLngLat([2.35, 48.86]);
	const matrix = new Float32Array(16);

	function requestNextFrame() {
		// Nobody can see the map: let the loop die. The observer restarts it.
		if (!onScreen.visible) return;

		if (mode === 'continuous') {
			// One frame per display refresh, for as long as render() keeps asking
			map.triggerRepaint();
		} else if (mode === 'throttled' && timer === undefined) {
			timer = setTimeout(() => {
				timer = undefined;
				map.triggerRepaint();
			}, 1000 / THROTTLED_FPS);
		}
		// 'none': ask for nothing. The layer is redrawn when the map has its own reason to.
	}

	return {
		id: 'radar',
		type: 'custom',

		get frames() {
			return frames;
		},

		setMode(next) {
			mode = next;
			clearTimeout(timer);
			timer = undefined;
			// A state change that affects the picture is itself a reason for a frame
			map?.triggerRepaint();
		},

		onAdd(addedMap, gl) {
			map = addedMap;
			program = createProgram(gl, vertexSource, fragmentSource);
			quad = createVertexArray(gl, program, {
				a_corner: { data: new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), size: 2 }
			});
			onScreen = watchOnScreen(map);
		},

		render(gl, args) {
			frames += 1;
			matrix.set(args.defaultProjectionData.mainMatrix);

			gl.useProgram(program);
			gl.uniformMatrix4fv(gl.getUniformLocation(program, 'u_matrix'), false, matrix);
			gl.uniform2f(gl.getUniformLocation(program, 'u_center'), center.x, center.y);
			gl.uniform1f(gl.getUniformLocation(program, 'u_turn'), (performance.now() / 4000) % 1);
			gl.bindVertexArray(quad.vao);
			gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
			gl.bindVertexArray(null);

			requestNextFrame();
		},

		onRemove(_map, gl) {
			clearTimeout(timer);
			onScreen.stop();
			gl.deleteProgram(program);
			quad.destroy();
		}
	};
}
