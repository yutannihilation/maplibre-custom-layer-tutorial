import { MercatorCoordinate, type CustomLayerInterface } from 'maplibre-gl';
import { createProgram, createVertexArray } from './gl';
import { translate } from './matrix';

export interface Box {
	center: [number, number];
	/** Side length and height, in meters. */
	size: number;
	height: number;
	color: [number, number, number];
}

const vertexSource = `#version 300 es
uniform mat4 u_matrix;
in vec3 a_pos;   // mercator units from the origin; z is up
in vec3 a_color;
out vec3 v_color;

void main() {
	v_color = a_color;
	gl_Position = u_matrix * vec4(a_pos, 1.0);
}`;

const fragmentSource = `#version 300 es
precision mediump float;
in vec3 v_color;
out vec4 fragColor;

void main() {
	fragColor = vec4(v_color, 1.0);
}`;

/** Opaque boxes standing on the map. The rendering mode decides how they meet the depth buffer. */
export function createBoxesLayer(renderingMode: '2d' | '3d', boxes: Box[]): CustomLayerInterface {
	let program: WebGLProgram;
	let mesh: ReturnType<typeof createVertexArray>;
	let vertexCount = 0;
	const matrix = new Float32Array(16);

	const origin = MercatorCoordinate.fromLngLat(boxes[0].center);
	// The z axis of the matrix is in the same units as x and y, so a height
	// in meters is scaled like a horizontal distance in meters
	const meter = origin.meterInMercatorCoordinateUnits();

	return {
		id: 'boxes',
		type: 'custom',
		renderingMode,

		onAdd(_map, gl) {
			program = createProgram(gl, vertexSource, fragmentSource);
			const positions: number[] = [];
			const colors: number[] = [];

			for (const box of boxes) {
				const center = MercatorCoordinate.fromLngLat(box.center);
				const [cx, cy] = [center.x - origin.x, center.y - origin.y];
				const half = (box.size / 2) * meter;
				const top = box.height * meter;
				// Corners of the footprint, counter-clockwise seen from above
				const corners = [
					[cx - half, cy - half],
					[cx + half, cy - half],
					[cx + half, cy + half],
					[cx - half, cy + half]
				];
				const quad = (p: number[][], shade: number) => {
					for (const i of [0, 1, 2, 0, 2, 3]) {
						positions.push(...p[i]);
						colors.push(...box.color.map((channel) => channel * shade));
					}
				};
				// Four walls, each with its own brightness, drawn before the roof
				corners.forEach(([x, y], i) => {
					const [nx, ny] = corners[(i + 1) % 4];
					quad(
						[
							[x, y, 0],
							[nx, ny, 0],
							[nx, ny, top],
							[x, y, top]
						],
						0.55 + 0.1 * i
					);
				});
				quad(
					corners.map(([x, y]) => [x, y, top]),
					1
				);
			}

			vertexCount = positions.length / 3;
			mesh = createVertexArray(gl, program, {
				a_pos: { data: new Float32Array(positions), size: 3 },
				a_color: { data: new Float32Array(colors), size: 3 }
			});
		},

		render(gl, args) {
			// No gl.enable(gl.DEPTH_TEST) here: MapLibre has set the depth state
			// that belongs to the rendering mode before calling render()
			matrix.set(translate(args.defaultProjectionData.mainMatrix, origin.x, origin.y));
			gl.useProgram(program);
			gl.uniformMatrix4fv(gl.getUniformLocation(program, 'u_matrix'), false, matrix);
			gl.bindVertexArray(mesh.vao);
			gl.drawArrays(gl.TRIANGLES, 0, vertexCount);
			gl.bindVertexArray(null);
		},

		onRemove(_map, gl) {
			gl.deleteProgram(program);
			mesh.destroy();
		}
	};
}
