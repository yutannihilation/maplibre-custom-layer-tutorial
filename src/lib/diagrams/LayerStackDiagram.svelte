<script lang="ts">
	import Figure from './Figure.svelte';

	// The layers of the demo style, top of the stack first, with the triangle where the demo puts it
	const layers: { id: string; type: string; yours?: boolean }[] = [
		{ id: 'crimea-fill', type: 'fill' },
		{ id: 'countries-label', type: 'symbol' },
		{ id: 'hello-triangle', type: 'custom', yours: true },
		{ id: 'geolines-label', type: 'symbol' },
		{ id: 'geolines', type: 'line' },
		{ id: 'countries-boundary', type: 'line' },
		{ id: 'countries-fill', type: 'fill' },
		{ id: 'coastline', type: 'line' },
		{ id: 'background', type: 'background' }
	];
	const rowY = (index: number) => 18 + index * 29;
</script>

<Figure
	title="The layer stack of the demo map, with the custom layer inserted below the country labels"
	height={286}
	legend={['yours', ['ml', "MapLibre's own layers"]]}
>
	{#snippet drawing(a)}
		<!-- stacking order -->
		<line x1="28" y1={rowY(8) + 22} x2="28" y2={rowY(0) + 2} class="line" marker-end={a.ink} />
		<text x="16" y="150" text-anchor="middle" transform="rotate(-90 16 150)" class="small muted">
			from bottom to top
		</text>

		{#each layers as layer, index (layer.id)}
			<rect
				x="48"
				y={rowY(index)}
				width="290"
				height="24"
				rx="4"
				class={layer.yours ? 'yours' : 'ml'}
			/>
			<text x="60" y={rowY(index) + 16} class={['mono', layer.yours && 'strong']}>{layer.id}</text>
			<text x="328" y={rowY(index) + 16} text-anchor="end" class="small muted">{layer.type}</text>
		{/each}

		<!-- notes -->
		<text x="362" y={rowY(0) + 16} class="small muted">
			top of the stack: covers what is below
		</text>
		<text x="362" y={rowY(8) + 16} class="small muted">bottom of the stack</text>

		<line
			x1="356"
			y1={rowY(2) + 12}
			x2="342"
			y2={rowY(2) + 12}
			class="yours-line"
			marker-end={a.yours}
		/>
		<text x="362" y={rowY(2) + 9} class="mono">map.addLayer(layer, 'countries-label')</text>
		<text x="362" y={rowY(2) + 26} class="small">
			puts the layer directly below the layer with that id.
		</text>
		<text x="362" y={rowY(2) + 42} class="small">Without the second argument it goes on top.</text>
	{/snippet}
	A custom layer takes one place in the style's layer stack, like a <code>fill</code> or a
	<code>symbol</code> layer. In every frame its <code>render</code> is called when the painting reaches
	that place, so the triangle covers the country polygons and is covered by their labels.
</Figure>
