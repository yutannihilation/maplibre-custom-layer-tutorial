import type { CRS, CustomLayerInterface } from 'maplibre-gl';
import { createProgram, createVertexArray } from './gl';

const METERS_PER_DEGREE = (2 * Math.PI * 6378137) / 360;

/**
 * An equirectangular ("plate carrée") world: x is the longitude and y the
 * latitude, both scaled to meters at the equator. It needs no library, and
 * its straight, evenly spaced parallels are easy to tell from mercator's.
 */
export const equirectangular: CRS = {
	name: 'custom:equirectangular',
	projection: {
		forward: ([lng, lat]) => [lng * METERS_PER_DEGREE, lat * METERS_PER_DEGREE],
		inverse: ([x, y]) => [x / METERS_PER_DEGREE, y / METERS_PER_DEGREE]
	},
	tileMatrixSet: {
		// Tile 0/0/0 is a square. The world is 360° wide and 180° tall, so
		// the square is 360° on both sides and the world sits in its middle.
		origin: [-180 * METERS_PER_DEGREE, 180 * METERS_PER_DEGREE],
		extentAtZoom0: 360 * METERS_PER_DEGREE
	}
};

/**
 * Converts lng/lat to what a custom layer's matrix takes on a map in `crs`:
 * a position in the unit square of tile 0/0/0, with y pointing down.
 * This is the role `MercatorCoordinate.fromLngLat` has on a mercator map.
 */
export function toWorld(crs: CRS, lngLat: [number, number]): [number, number] {
	const [x, y] = crs.projection.forward(lngLat);
	const { origin, extentAtZoom0 } = crs.tileMatrixSet;
	return [(x - origin[0]) / extentAtZoom0, (origin[1] - y) / extentAtZoom0];
}

/** Points along the shortest path between two places on a sphere. */
function greatCircle(from: [number, number], to: [number, number], steps: number) {
	const toVector = ([lng, lat]: [number, number]) => {
		const [l, p] = [(lng * Math.PI) / 180, (lat * Math.PI) / 180];
		return [Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)];
	};
	const [a, b] = [toVector(from), toVector(to)];
	const angle = Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]);
	const points: [number, number][] = [];
	for (let i = 0; i <= steps; i++) {
		const t = i / steps;
		const [wa, wb] = [Math.sin((1 - t) * angle), Math.sin(t * angle)];
		const [x, y, z] = [0, 1, 2].map((k) => (wa * a[k] + wb * b[k]) / Math.sin(angle));
		points.push([(Math.atan2(y, x) * 180) / Math.PI, (Math.asin(z) * 180) / Math.PI]);
	}
	return points;
}

const vertexSource = `#version 300 es
uniform mat4 u_matrix;
in vec2 a_pos; // world coordinates of the CRS, 0..1
in float a_route;
out float v_route;

void main() {
	v_route = a_route;
	gl_Position = u_matrix * vec4(a_pos, 0.0, 1.0);
}`;

const fragmentSource = `#version 300 es
precision mediump float;
in float v_route;
out vec4 fragColor;

void main() {
	fragColor = v_route > 0.5 ? vec4(0.85, 0.15, 0.35, 1.0) : vec4(0.25, 0.35, 0.55, 1.0) * 0.5;
}`;

/** A graticule every 15°, and the great circle between two places. */
export function createGraticuleLayer(
	crs: CRS,
	route: { from: [number, number]; to: [number, number] }
): CustomLayerInterface {
	let program: WebGLProgram;
	let lines: ReturnType<typeof createVertexArray>;
	let vertexCount = 0;
	const matrix = new Float32Array(16);

	return {
		id: 'graticule',
		type: 'custom',

		onAdd(_map, gl) {
			program = createProgram(gl, vertexSource, fragmentSource);

			const positions: number[] = [];
			const isRoute: number[] = [];
			// gl.LINES takes two vertices per segment
			const segment = (a: [number, number], b: [number, number], onRoute: number) => {
				positions.push(...toWorld(crs, a), ...toWorld(crs, b));
				isRoute.push(onRoute, onRoute);
			};

			for (let lng = -180; lng <= 180; lng += 15) segment([lng, -90], [lng, 90], 0);
			for (let lat = -90; lat <= 90; lat += 15) segment([-180, lat], [180, lat], 0);

			// Straight lines between projected samples: the curve is in the samples
			const path = greatCircle(route.from, route.to, 128);
			for (let i = 1; i < path.length; i++) segment(path[i - 1], path[i], 1);

			vertexCount = positions.length / 2;
			lines = createVertexArray(gl, program, {
				a_pos: { data: new Float32Array(positions), size: 2 },
				a_route: { data: new Float32Array(isRoute), size: 1 }
			});
		},

		render(gl, args) {
			// The same field as on a mercator map: on a registered CRS it takes
			// the CRS's world coordinates instead of mercator ones
			matrix.set(args.defaultProjectionData.mainMatrix);
			gl.useProgram(program);
			gl.uniformMatrix4fv(gl.getUniformLocation(program, 'u_matrix'), false, matrix);
			gl.bindVertexArray(lines.vao);
			gl.drawArrays(gl.LINES, 0, vertexCount);
			gl.bindVertexArray(null);
		},

		onRemove(_map, gl) {
			gl.deleteProgram(program);
			lines.destroy();
		}
	};
}
