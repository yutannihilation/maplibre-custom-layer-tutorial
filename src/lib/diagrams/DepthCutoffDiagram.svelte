<script lang="ts">
	import Figure from './Figure.svelte';

	// Top of the stack first. `zone` is where the layer lies relative to the first 3D layer.
	const rows: { name: string; type: string; zone: 'above' | '3d' | 'below'; yours?: boolean }[] = [
		{ name: 'labels', type: 'symbol', zone: 'above' },
		{ name: 'your layer', type: 'custom, "2d"', zone: 'above', yours: true },
		{ name: 'buildings', type: 'fill-extrusion', zone: '3d' },
		{ name: 'roads', type: 'line', zone: 'below' },
		{ name: 'land', type: 'fill', zone: 'below' },
		{ name: 'background', type: 'background', zone: 'below' }
	];
	const depth = {
		above: ['off', 'painted over everything below'],
		'3d': ['LEQUAL, writing depth', 'true depth, in the 3D range'],
		below: ['LEQUAL', "at the layer's own fixed depth"]
	};
	const rowY = (index: number) => 50 + index * 40 + (index > 2 ? 26 : 0);
</script>

<Figure
	title="How the depth test is set for each layer of a stack that contains one 3D layer"
	height={330}
	legend={['yours', 'ml']}
>
	{#snippet drawing()}
		<text x="20" y="32" class="small muted">the layer stack, top first</text>
		<text x="262" y="32" class="strong">Depth test for the layer</text>
		<text x="540" y="32" class="strong">Opaque pass</text>

		{#each rows as row, index (row.name)}
			{@const y = rowY(index)}
			<rect x="20" {y} width="222" height="32" rx="5" class={row.yours ? 'yours' : 'ml'} />
			<text x="32" y={y + 21} class={row.yours || row.zone === '3d' ? 'strong' : ''}>
				{row.name}
			</text>
			<text x="232" y={y + 21} text-anchor="end" class="small muted">{row.type}</text>

			<text x="262" y={y + 14} class="mono">{depth[row.zone][0]}</text>
			<text x="262" y={y + 29} class="small muted">{depth[row.zone][1]}</text>

			<text x="540" y={y + 21}>{row.zone === 'below' ? 'on' : 'off'}</text>
		{/each}

		<!-- the cut -->
		<line x1="20" y1={rowY(2) + 46} x2="700" y2={rowY(2) + 46} class="line dashed" />
		<text x="20" y={rowY(2) + 62} class="small">
			↑ from the first 3D layer upwards, layers no longer rely on per-layer depths
		</text>
	{/snippet}
	Below the first 3D layer, every layer is tested against a depth of its own, and the opaque pass is on:
	a fully opaque fill or background there is drawn first and hides what is under it. From that layer upwards
	the opaque pass is off, and a 2D layer, yours included, is simply painted over what is there.
</Figure>
