import type { CustomLayerInterface } from 'maplibre-gl';

/**
 * A layer that draws nothing and reports each call of its hooks, with the
 * framebuffer that is bound at that moment.
 */
export function createTraceLayer(
	id: string,
	report: (message: string) => void,
	options: { prerender?: boolean } = {}
): CustomLayerInterface {
	const target = (gl: WebGL2RenderingContext) =>
		gl.getParameter(gl.FRAMEBUFFER_BINDING) === null ? 'the canvas' : 'a framebuffer object';

	const layer: CustomLayerInterface = {
		id,
		type: 'custom',
		onAdd: () => report(`${id}.onAdd()`),
		render: (gl) => report(`${id}.render()      draws into ${target(gl)}`),
		onRemove: () => report(`${id}.onRemove()`)
	};

	// Defining prerender is what opts a layer into the offscreen pass
	if (options.prerender) {
		layer.prerender = (gl) => report(`${id}.prerender()   bound: ${target(gl)}`);
	}
	return layer;
}
