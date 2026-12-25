<script lang="ts">
	import Figure from './Figure.svelte';
</script>

<Figure
	title="The map's canvas already has a WebGL 2 context, so asking it for a WebGPU context returns null; WebGPU needs a second canvas on top"
	height={208}
	legend={['yours', 'ml']}
>
	{#snippet drawing(a)}
		<!-- left: one canvas, one kind of context -->
		<text x="20" y="24" class="strong">The map's canvas</text>

		<rect x="20" y="40" width="130" height="130" rx="6" class="ml" />
		<text x="85" y="100" text-anchor="middle" class="mono">&lt;canvas&gt;</text>
		<text x="85" y="118" text-anchor="middle" class="small muted">WebGL 2, for life</text>

		<line x1="152" y1="76" x2="186" y2="76" class="ml-line" marker-start={a.ml} />
		<text x="192" y="72" class="mono">getContext('webgl2')</text>
		<text x="192" y="89" class="small">MapLibre asked first: it gets the context</text>

		<line x1="152" y1="136" x2="186" y2="136" class="yours-line dashed" />
		<text x="192" y="132" class="mono">getContext('webgpu')</text>
		<text x="192" y="149" class="small">
			returns <tspan class="mono">null</tspan>: the canvas is taken
		</text>

		<line x1="446" y1="14" x2="446" y2="196" class="guide" />

		<!-- right: the workaround -->
		<text x="468" y="24" class="strong">WebGPU today</text>

		<rect x="468" y="58" width="150" height="112" rx="6" class="ml" />
		<text x="478" y="160" class="small">map canvas (WebGL 2)</text>
		<rect x="500" y="40" width="150" height="98" rx="6" class="yours" style="fill-opacity: 0.6" />
		<text x="575" y="84" text-anchor="middle" class="small strong">your canvas</text>
		<text x="575" y="101" text-anchor="middle" class="small">(WebGPU)</text>
		<text x="468" y="190" class="small muted">always on top; no shared depth</text>
	{/snippet}
	A canvas keeps the first kind of context it was asked for. A custom layer cannot get a WebGPU device
	for the map's canvas, and a second canvas can only sit above the whole map.
</Figure>
