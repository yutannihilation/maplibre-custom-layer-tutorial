import type { CustomLayerInterface } from 'maplibre-gl';

export type StateSnapshot = Record<string, string>;

/**
 * Reads the parts of the GL state a custom layer cares about.
 *
 * Reading state back with getParameter() makes the browser wait for the GPU
 * process, so this is for learning and debugging, never for a render loop.
 */
export function readState(gl: WebGL2RenderingContext): StateSnapshot {
	// GL enums are plain numbers, and several names share a number (ONE and
	// LINES are both 1), so each kind of value gets its own short list of names
	const named = (value: number, names: string[]) =>
		names.find((key) => gl[key as keyof WebGL2RenderingContext] === value) ?? String(value);
	const factor = (value: number) =>
		named(value, [
			'ZERO',
			'ONE',
			'SRC_ALPHA',
			'ONE_MINUS_SRC_ALPHA',
			'DST_ALPHA',
			'CONSTANT_COLOR'
		]);
	const comparison = (value: number) =>
		named(value, ['NEVER', 'LESS', 'EQUAL', 'LEQUAL', 'GREATER', 'NOTEQUAL', 'GEQUAL', 'ALWAYS']);
	const range = gl.getParameter(gl.DEPTH_RANGE) as Float32Array;

	return {
		FRAMEBUFFER_BINDING:
			gl.getParameter(gl.FRAMEBUFFER_BINDING) === null ? 'null (the canvas)' : 'a framebuffer',
		BLEND: String(gl.isEnabled(gl.BLEND)),
		'blendFunc (rgb)': `${factor(gl.getParameter(gl.BLEND_SRC_RGB))}, ${factor(gl.getParameter(gl.BLEND_DST_RGB))}`,
		DEPTH_TEST: String(gl.isEnabled(gl.DEPTH_TEST)),
		DEPTH_FUNC: comparison(gl.getParameter(gl.DEPTH_FUNC)),
		DEPTH_WRITEMASK: String(gl.getParameter(gl.DEPTH_WRITEMASK)),
		DEPTH_RANGE: `${range[0].toFixed(5)} … ${range[1].toFixed(5)}`,
		STENCIL_TEST: String(gl.isEnabled(gl.STENCIL_TEST)),
		CULL_FACE: String(gl.isEnabled(gl.CULL_FACE)),
		ACTIVE_TEXTURE: `TEXTURE${gl.getParameter(gl.ACTIVE_TEXTURE) - gl.TEXTURE0}`,
		VERTEX_ARRAY_BINDING: gl.getParameter(gl.VERTEX_ARRAY_BINDING) === null ? 'null' : 'a VAO',
		UNPACK_FLIP_Y_WEBGL: String(gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL)),
		UNPACK_PREMULTIPLY_ALPHA_WEBGL: String(gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL)),
		UNPACK_ALIGNMENT: String(gl.getParameter(gl.UNPACK_ALIGNMENT))
	};
}

/**
 * A layer that draws nothing. It takes one snapshot of the state it finds on
 * entry to `prerender` and to `render`, the next time each is called.
 */
export function createProbeLayer(
	renderingMode: '2d' | '3d',
	report: (hook: 'prerender' | 'render', state: StateSnapshot) => void
): CustomLayerInterface {
	const pending = { prerender: true, render: true };
	return {
		id: 'state-probe',
		type: 'custom',
		renderingMode,
		prerender(gl) {
			if (!pending.prerender) return;
			pending.prerender = false;
			report('prerender', readState(gl));
		},
		render(gl) {
			if (!pending.render) return;
			pending.render = false;
			report('render', readState(gl));
		}
	};
}
