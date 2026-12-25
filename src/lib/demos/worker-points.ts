import type { CustomLayerInterface, Map } from 'maplibre-gl';
import { createProgram } from './gl';

export interface PointsLayer extends CustomLayerInterface {
	/** Hands the layer new positions. Callable at any time, from any callback. */
	setData(positions: Float32Array): void;
}

const vertexSource = `#version 300 es
uniform mat4 u_matrix;
in vec2 a_pos;

void main() {
	gl_Position = u_matrix * vec4(a_pos, 0.0, 1.0);
	gl_PointSize = 1.5;
}`;

const fragmentSource = `#version 300 es
precision mediump float;
out vec4 fragColor;

void main() {
	// faint points that add up where they are dense
	fragColor = vec4(0.55, 0.1, 0.6, 1.0) * 0.05;
}`;

export function createPointsLayer(): PointsLayer {
	let map: Map | undefined;
	let program: WebGLProgram;
	let vao: WebGLVertexArrayObject;
	let buffer: WebGLBuffer;
	let count = 0;
	// CPU-side data that has arrived and is waiting for a frame
	let pending: Float32Array | undefined;
	const matrix = new Float32Array(16);

	return {
		id: 'worker-points',
		type: 'custom',

		setData(positions) {
			// No GL here. This runs in a message handler, between frames, where
			// the layer has no business touching the context.
			pending = positions;
			map?.triggerRepaint();
		},

		onAdd(addedMap, gl) {
			map = addedMap;
			program = createProgram(gl, vertexSource, fragmentSource);
			vao = gl.createVertexArray();
			buffer = gl.createBuffer();
			gl.bindVertexArray(vao);
			gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
			const location = gl.getAttribLocation(program, 'a_pos');
			gl.enableVertexAttribArray(location);
			gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 0, 0);
			gl.bindVertexArray(null);
		},

		render(gl, args) {
			// The upload happens here, inside the frame, where the state is known
			if (pending) {
				gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
				gl.bufferData(gl.ARRAY_BUFFER, pending, gl.STATIC_DRAW);
				count = pending.length / 2;
				pending = undefined; // let the CPU copy be garbage collected
			}
			if (count === 0) return;

			matrix.set(args.defaultProjectionData.mainMatrix);
			gl.useProgram(program);
			gl.uniformMatrix4fv(gl.getUniformLocation(program, 'u_matrix'), false, matrix);
			gl.bindVertexArray(vao);
			gl.drawArrays(gl.POINTS, 0, count);
			gl.bindVertexArray(null);
		},

		onRemove(_map, gl) {
			map = undefined;
			gl.deleteProgram(program);
			gl.deleteVertexArray(vao);
			gl.deleteBuffer(buffer);
		}
	};
}
