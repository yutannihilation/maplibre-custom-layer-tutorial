import { MercatorCoordinate, type CustomLayerInterface } from 'maplibre-gl';
import { createProgram, createVertexArray } from './gl';

const vertexSource = `#version 300 es
uniform mat4 u_matrix;
uniform vec2 u_center;
uniform float u_radius;
in vec2 a_corner; // -1..1
out vec2 v_corner;

void main() {
	v_corner = a_corner;
	gl_Position = u_matrix * vec4(u_center + a_corner * u_radius, 0.0, 1.0);
}`;

const fragmentSource = `#version 300 es
precision mediump float;
uniform bool u_premultiply;
in vec2 v_corner;
out vec4 fragColor;

void main() {
	// an orange disc whose alpha fades from 1 at the center to 0 at the rim
	vec3 color = vec3(1.0, 0.45, 0.0);
	float alpha = clamp(1.0 - length(v_corner), 0.0, 1.0);

	fragColor = u_premultiply
		? vec4(color * alpha, alpha) // what MapLibre's blend function expects
		: vec4(color, alpha);        // "straight" alpha: too bright wherever alpha < 1
}`;

/** Two discs with the same colour and alpha: the left one forgets to premultiply. */
export function createPremultipliedLayer(): CustomLayerInterface {
	let program: WebGLProgram;
	let quad: ReturnType<typeof createVertexArray>;
	const matrix = new Float32Array(16);

	const discs = [
		{ center: MercatorCoordinate.fromLngLat([-12, 48]), premultiply: false },
		{ center: MercatorCoordinate.fromLngLat([18, 48]), premultiply: true }
	];

	return {
		id: 'premultiplied',
		type: 'custom',

		onAdd(_map, gl) {
			program = createProgram(gl, vertexSource, fragmentSource);
			quad = createVertexArray(gl, program, {
				a_corner: { data: new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), size: 2 }
			});
		},

		render(gl, args) {
			matrix.set(args.defaultProjectionData.mainMatrix);
			gl.useProgram(program);
			gl.uniformMatrix4fv(gl.getUniformLocation(program, 'u_matrix'), false, matrix);
			gl.uniform1f(gl.getUniformLocation(program, 'u_radius'), 0.035);
			gl.bindVertexArray(quad.vao);
			for (const disc of discs) {
				gl.uniform2f(gl.getUniformLocation(program, 'u_center'), disc.center.x, disc.center.y);
				gl.uniform1i(gl.getUniformLocation(program, 'u_premultiply'), disc.premultiply ? 1 : 0);
				gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
			}
			gl.bindVertexArray(null);
		},

		onRemove(_map, gl) {
			gl.deleteProgram(program);
			quad.destroy();
		}
	};
}
