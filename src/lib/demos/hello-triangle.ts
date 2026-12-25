import { MercatorCoordinate, type CustomLayerInterface } from 'maplibre-gl';
import { createProgram } from './gl';

const vertexSource = `#version 300 es
uniform mat4 u_matrix;
in vec2 a_pos;

void main() {
	// a_pos is a mercator coordinate: [0, 0] is the top-left corner of the
	// world and [1, 1] the bottom-right one
	gl_Position = u_matrix * vec4(a_pos, 0.0, 1.0);
}`;

const fragmentSource = `#version 300 es
precision mediump float;
out vec4 fragColor;

void main() {
	vec3 color = vec3(0.86, 0.15, 0.27);
	float alpha = 0.6;
	// MapLibre blends with premultiplied alpha, so rgb is multiplied by alpha
	fragColor = vec4(color * alpha, alpha);
}`;

export function createTriangleLayer(): CustomLayerInterface {
	let program: WebGLProgram;
	let matrixLocation: WebGLUniformLocation | null;
	let vao: WebGLVertexArrayObject;
	let buffer: WebGLBuffer;
	// MapLibre hands out a float64 matrix, and WebGL takes float32
	const matrix = new Float32Array(16);

	return {
		id: 'hello-triangle',
		type: 'custom',

		// Called once, by map.addLayer(). Create what lives on the GPU here.
		onAdd(_map, gl) {
			program = createProgram(gl, vertexSource, fragmentSource);
			matrixLocation = gl.getUniformLocation(program, 'u_matrix');

			const corners = [
				MercatorCoordinate.fromLngLat({ lng: 25.004, lat: 60.239 }), // Helsinki
				MercatorCoordinate.fromLngLat({ lng: 13.403, lat: 52.562 }), // Berlin
				MercatorCoordinate.fromLngLat({ lng: 30.498, lat: 50.541 }) // Kyiv
			];

			// A vertex array object remembers the buffer and the attribute
			// layout, so that render() has a single thing to bind
			vao = gl.createVertexArray();
			gl.bindVertexArray(vao);
			buffer = gl.createBuffer();
			gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
			gl.bufferData(
				gl.ARRAY_BUFFER,
				new Float32Array(corners.flatMap((c) => [c.x, c.y])),
				gl.STATIC_DRAW
			);
			const location = gl.getAttribLocation(program, 'a_pos');
			gl.enableVertexAttribArray(location);
			gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 0, 0);
			gl.bindVertexArray(null);
		},

		// Called once per frame, when it is this layer's turn in the stack.
		render(gl, args) {
			matrix.set(args.defaultProjectionData.mainMatrix);

			gl.useProgram(program);
			gl.uniformMatrix4fv(matrixLocation, false, matrix);
			gl.bindVertexArray(vao);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
			gl.bindVertexArray(null);
		},

		// Called by map.removeLayer(), and when the WebGL context is lost.
		onRemove(_map, gl) {
			gl.deleteProgram(program);
			gl.deleteBuffer(buffer);
			gl.deleteVertexArray(vao);
		}
	};
}
