import {
	MercatorCoordinate,
	type CustomLayerInterface,
	type CustomRenderMethodInput,
	type Map as MapLibreMap
} from 'maplibre-gl';
import { createProgram } from './gl';

export interface PatchLayer extends CustomLayerInterface {
	/** Splits the rectangle into `cells` × `cells` quads. */
	setSubdivision(cells: number): void;
	/** The shader variant MapLibre asked for in the last frame. */
	readonly variant: string;
}

const fragmentSource = `#version 300 es
precision mediump float;
in vec2 v_uv;
out vec4 fragColor;

void main() {
	// a checkerboard, so that the bending of the surface is visible
	vec2 cell = floor(v_uv * 8.0);
	float dark = mod(cell.x + cell.y, 2.0);
	float alpha = 0.55;
	fragColor = vec4(mix(vec3(1.0, 0.75, 0.1), vec3(0.85, 0.2, 0.3), dark) * alpha, alpha);
}`;

interface Variant {
	program: WebGLProgram;
	locations: Record<string, WebGLUniformLocation | null>;
}

/** A rectangle from 50°W 55°N to 50°E 10°S that follows whatever projection the map is in. */
export function createPatchLayer(): PatchLayer {
	let map: MapLibreMap;
	let vao: WebGLVertexArrayObject;
	let vertexBuffer: WebGLBuffer;
	let indexBuffer: WebGLBuffer;
	let indexCount = 0;
	let cells = 1;
	let geometryDirty = true;
	let variantName = '';
	// One compiled program per projection variant
	const variants = new Map<string, Variant>();
	const f32 = new Float32Array(16);

	function getVariant(
		gl: WebGL2RenderingContext,
		shaderData: CustomRenderMethodInput['shaderData']
	) {
		let variant = variants.get(shaderData.variantName);
		if (variant) return variant;

		// The prelude declares u_projection_matrix and defines projectTile()
		// for the current projection. It is different text under mercator and
		// under globe, which is why the program is compiled per variant.
		const vertexSource = `#version 300 es
${shaderData.vertexShaderPrelude}
${shaderData.define}

in vec2 a_pos; // mercator 0..1
in vec2 a_uv;
out vec2 v_uv;

void main() {
	v_uv = a_uv;
	gl_Position = projectTile(a_pos);
}`;
		// The attribute locations are fixed, so one VAO serves every variant
		const program = createProgram(gl, vertexSource, fragmentSource, { a_pos: 0, a_uv: 1 });

		const names = [
			'u_projection_matrix',
			'u_projection_fallback_matrix',
			'u_projection_tile_mercator_coords',
			'u_projection_clipping_plane',
			'u_projection_tile_origin',
			'u_projection_tile_origin_position',
			'u_projection_transition'
		];
		variant = {
			program,
			// A uniform the variant does not have gets a null location, and
			// setting a null location does nothing: no branching needed below
			locations: Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(program, n)]))
		};
		variants.set(shaderData.variantName, variant);
		return variant;
	}

	function buildGeometry(gl: WebGL2RenderingContext) {
		const northWest = MercatorCoordinate.fromLngLat([-50, 55]);
		const southEast = MercatorCoordinate.fromLngLat([50, -10]);
		const vertices: number[] = [];
		const indices: number[] = [];
		for (let row = 0; row <= cells; row++) {
			for (let column = 0; column <= cells; column++) {
				const u = column / cells;
				const v = row / cells;
				vertices.push(
					northWest.x + (southEast.x - northWest.x) * u,
					northWest.y + (southEast.y - northWest.y) * v,
					u,
					v
				);
			}
		}
		for (let row = 0; row < cells; row++) {
			for (let column = 0; column < cells; column++) {
				const a = row * (cells + 1) + column;
				const b = a + cells + 1;
				indices.push(a, b, a + 1, a + 1, b, b + 1);
			}
		}
		gl.bindVertexArray(vao);
		gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
		gl.enableVertexAttribArray(0);
		gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0);
		gl.enableVertexAttribArray(1);
		gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8);
		gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
		gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
		gl.bindVertexArray(null);
		indexCount = indices.length;
		geometryDirty = false;
	}

	return {
		id: 'globe-patch',
		type: 'custom',

		get variant() {
			return variantName;
		},

		setSubdivision(next) {
			cells = next;
			geometryDirty = true;
			map?.triggerRepaint();
		},

		onAdd(addedMap, gl) {
			map = addedMap;
			vao = gl.createVertexArray();
			vertexBuffer = gl.createBuffer();
			indexBuffer = gl.createBuffer();
		},

		render(gl, args) {
			if (geometryDirty) buildGeometry(gl);
			variantName = args.shaderData.variantName;
			const { program, locations } = getVariant(gl, args.shaderData);
			const projection = args.defaultProjectionData;

			gl.useProgram(program);
			f32.set(projection.mainMatrix);
			gl.uniformMatrix4fv(locations.u_projection_matrix, false, f32);
			// Everything below is only read by the globe variant
			f32.set(projection.fallbackMatrix);
			gl.uniformMatrix4fv(locations.u_projection_fallback_matrix, false, f32);
			gl.uniform4f(locations.u_projection_tile_mercator_coords, ...projection.tileMercatorCoords);
			gl.uniform4f(locations.u_projection_clipping_plane, ...projection.clippingPlane);
			gl.uniform4f(locations.u_projection_tile_origin, ...projection.tileOrigin);
			gl.uniform2f(locations.u_projection_tile_origin_position, ...projection.tileOriginPosition);
			gl.uniform1f(locations.u_projection_transition, projection.projectionTransition);

			gl.bindVertexArray(vao);
			gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_SHORT, 0);
			gl.bindVertexArray(null);
		},

		onRemove(_map, gl) {
			for (const { program } of variants.values()) gl.deleteProgram(program);
			variants.clear();
			gl.deleteVertexArray(vao);
			gl.deleteBuffer(vertexBuffer);
			gl.deleteBuffer(indexBuffer);
		}
	};
}
