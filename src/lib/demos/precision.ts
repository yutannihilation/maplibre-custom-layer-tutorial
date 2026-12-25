import { MercatorCoordinate, type CustomLayerInterface, type Map } from 'maplibre-gl';
import { createProgram } from './gl';
import { translate } from './matrix';

export type PrecisionMode = 'absolute' | 'relative';

export interface PrecisionLayer extends CustomLayerInterface {
	setMode(mode: PrecisionMode): void;
}

const vertexSource = `#version 300 es
uniform mat4 u_matrix;
in vec2 a_pos;

void main() {
	gl_Position = u_matrix * vec4(a_pos, 0.0, 1.0);
}`;

const fragmentSource = `#version 300 es
precision mediump float;
uniform vec4 u_color;
out vec4 fragColor;

void main() {
	fragColor = u_color;
}`;

/** A circle of 12 m radius, drawn from the same float64 numbers in two ways. */
export function createPrecisionLayer(lngLat: [number, number]): PrecisionLayer {
	let map: Map;
	let program: WebGLProgram;
	let absolute: { vao: WebGLVertexArrayObject; buffer: WebGLBuffer };
	let relative: { vao: WebGLVertexArrayObject; buffer: WebGLBuffer };
	let mode: PrecisionMode = 'absolute';
	const matrix = new Float32Array(16);

	// Everything below is float64, as all JavaScript numbers are
	const origin = MercatorCoordinate.fromLngLat(lngLat);
	const meter = origin.meterInMercatorCoordinateUnits();
	const SEGMENTS = 96;
	const offsets: number[] = []; // from the origin, in mercator units
	for (let i = 0; i < SEGMENTS; i++) {
		const angle = (i / SEGMENTS) * 2 * Math.PI;
		offsets.push(Math.cos(angle) * 12 * meter, Math.sin(angle) * 12 * meter);
	}

	function upload(gl: WebGL2RenderingContext, positions: number[]) {
		const vao = gl.createVertexArray();
		const buffer = gl.createBuffer();
		gl.bindVertexArray(vao);
		gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
		// This is the moment the numbers are rounded to float32
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);
		const location = gl.getAttribLocation(program, 'a_pos');
		gl.enableVertexAttribArray(location);
		gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 0, 0);
		gl.bindVertexArray(null);
		return { vao, buffer };
	}

	return {
		id: 'precision',
		type: 'custom',

		setMode(next) {
			mode = next;
			map?.triggerRepaint();
		},

		onAdd(addedMap, gl) {
			map = addedMap;
			program = createProgram(gl, vertexSource, fragmentSource);
			// Absolute: the origin is added first, then the sum is rounded. Near
			// x = 0.9 neighbouring float32 values are 6e-8 apart, which is 2.4 m
			// of mercator at the equator.
			absolute = upload(
				gl,
				offsets.map((offset, i) => (i % 2 === 0 ? origin.x : origin.y) + offset)
			);
			// Relative: only the small offsets are rounded, and they keep seven
			// significant digits of their own
			relative = upload(gl, offsets);
		},

		render(gl, args) {
			const mainMatrix = args.defaultProjectionData.mainMatrix;
			if (mode === 'absolute') {
				matrix.set(mainMatrix);
			} else {
				// Move the origin into the matrix while it is still float64
				matrix.set(translate(mainMatrix, origin.x, origin.y));
			}

			gl.useProgram(program);
			gl.uniformMatrix4fv(gl.getUniformLocation(program, 'u_matrix'), false, matrix);
			gl.bindVertexArray(mode === 'absolute' ? absolute.vao : relative.vao);
			gl.uniform4f(gl.getUniformLocation(program, 'u_color'), 0.1, 0.2, 0.5, 0.5);
			gl.drawArrays(gl.TRIANGLE_FAN, 0, SEGMENTS);
			gl.uniform4f(gl.getUniformLocation(program, 'u_color'), 0.2, 0.4, 1.0, 1.0);
			gl.drawArrays(gl.LINE_LOOP, 0, SEGMENTS);
			gl.bindVertexArray(null);
		},

		onRemove(_map, gl) {
			gl.deleteProgram(program);
			for (const { vao, buffer } of [absolute, relative]) {
				gl.deleteVertexArray(vao);
				gl.deleteBuffer(buffer);
			}
		}
	};
}
