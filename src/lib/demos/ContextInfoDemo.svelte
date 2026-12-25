<script lang="ts">
	import type { Map } from 'maplibre-gl';
	import DemoMap from '#lib/components/DemoMap.svelte';

	let facts = $state.raw<[string, string][]>([]);

	function onready(map: Map) {
		const canvas = map.getCanvas();
		// A layer's onAdd is the only public way to be handed the context,
		// and the canvas gives the same object back when asked again.
		const gl = canvas.getContext('webgl2');
		if (!gl) return;

		// A canvas keeps the first kind of context it was asked for:
		// asking for another kind answers null instead of a second context.
		const describe = (kind: string) => {
			try {
				return canvas.getContext(kind) === null ? 'null' : 'a context';
			} catch (error) {
				return `throws ${error instanceof Error ? error.name : 'an error'}`;
			}
		};

		const attributes = gl.getContextAttributes();
		facts = [
			['gl.getParameter(gl.VERSION)', String(gl.getParameter(gl.VERSION))],
			['gl instanceof WebGL2RenderingContext', String(gl instanceof WebGL2RenderingContext)],
			["canvas.getContext('webgpu')", describe('webgpu')],
			["canvas.getContext('webgl')", describe('webgl')],
			["canvas.getContext('2d')", describe('2d')],
			["'gpu' in navigator", String('gpu' in navigator)],
			[
				'attributes: alpha, premultipliedAlpha',
				`${attributes?.alpha}, ${attributes?.premultipliedAlpha}`
			],
			['attributes: depth, stencil', `${attributes?.depth}, ${attributes?.stencil}`],
			['attributes: antialias', String(attributes?.antialias)],
			['attributes: preserveDrawingBuffer', String(attributes?.preserveDrawingBuffer)],
			['drawing buffer', `${gl.drawingBufferWidth} × ${gl.drawingBufferHeight} px`],
			['canvas CSS size', `${canvas.clientWidth} × ${canvas.clientHeight} px`]
		];
	}
</script>

<DemoMap {onready} height={160}>
	<table class="demo-table">
		<tbody>
			{#each facts as [label, value] (label)}
				<tr><th scope="row">{label}</th><td>{value}</td></tr>
			{/each}
		</tbody>
	</table>
</DemoMap>
