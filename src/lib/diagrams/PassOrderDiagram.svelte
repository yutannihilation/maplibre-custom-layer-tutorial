<script lang="ts">
	import Figure from './Figure.svelte';

	// A numbered step, a remark, or nothing
	type Cell = { n: number; text: string; yours?: boolean } | string | undefined;
	// A style with two custom layers, top of the stack first. One row per layer, one cell per pass.
	const rows: { name: string; type: string; yours?: boolean; cells: [Cell, Cell, Cell] }[] = [
		{ name: 'labels', type: 'symbol', cells: [undefined, undefined, { n: 8, text: 'drawn' }] },
		{
			name: 'layer B',
			type: 'custom',
			yours: true,
			cells: [
				{ n: 2, text: 'prerender', yours: true },
				undefined,
				{ n: 7, text: 'render', yours: true }
			]
		},
		{ name: 'roads', type: 'line', cells: [undefined, undefined, { n: 6, text: 'drawn' }] },
		{
			name: 'land',
			type: 'fill, fully opaque',
			cells: [undefined, { n: 3, text: 'drawn' }, 'its outline only']
		},
		{
			name: 'layer A',
			type: 'custom',
			yours: true,
			cells: [
				{ n: 1, text: 'prerender', yours: true },
				undefined,
				{ n: 5, text: 'render', yours: true }
			]
		},
		{ name: 'background', type: 'opaque', cells: [undefined, { n: 4, text: 'drawn' }, undefined] }
	];
	const passes = [
		{ title: 'Offscreen pass', order: 'bottom to top', up: true },
		{ title: 'Opaque pass', order: 'top to bottom', up: false },
		{ title: 'Translucent pass', order: 'bottom to top', up: true }
	];
	const columnX = (index: number) => 252 + index * 156;
	const rowY = (index: number) => 76 + index * 40;
</script>

<Figure
	title="The order in which six layers are drawn in the three passes of one frame"
	height={326}
	legend={['yours', 'ml']}
>
	{#snippet drawing(a)}
		<text x="20" y="38" class="small muted">the layer stack,</text>
		<text x="20" y="54" class="small muted">top first</text>

		{#each passes as pass, index (pass.title)}
			{@const x = columnX(index)}
			<text x={x + 26} y="38" class="strong">{pass.title}</text>
			<text x={x + 26} y="54" class="small muted">{pass.order}</text>
			<!-- the direction the pass walks the stack in -->
			<line
				x1={x + 10}
				y1={pass.up ? rowY(5) + 30 : rowY(0) + 2}
				x2={x + 10}
				y2={pass.up ? rowY(0) + 2 : rowY(5) + 30}
				class="line"
				marker-end={a.ink}
			/>
		{/each}

		{#each rows as row, index (row.name)}
			{@const y = rowY(index)}
			<rect x="20" {y} width="212" height="32" rx="5" class={row.yours ? 'yours' : 'ml'} />
			<text x="32" y={y + 21} class={row.yours ? 'strong' : ''}>{row.name}</text>
			<text x="222" y={y + 21} text-anchor="end" class="small muted">{row.type}</text>

			{#each row.cells as cell, column (column)}
				{@const x = columnX(column) + 26}
				{#if typeof cell === 'string'}
					<text x={x + 59} y={y + 21} text-anchor="middle" class="small muted">{cell}</text>
				{:else if cell}
					<rect {x} {y} width="118" height="32" rx="5" class={cell.yours ? 'yours' : 'ml'} />
					<circle cx={x + 18} cy={y + 16} r="10" class={cell.yours ? 'yours-solid' : 'ml-solid'} />
					<text x={x + 18} y={y + 20.5} text-anchor="middle" class="small strong on-solid">
						{cell.n}
					</text>
					<text x={x + 36} y={y + 21} class={cell.yours ? 'mono strong' : ''}>{cell.text}</text>
				{:else}
					<line x1={x} y1={y + 16} x2={x + 118} y2={y + 16} class="guide dashed" />
				{/if}
			{/each}
		{/each}
	{/snippet}
	One frame of a style with two custom layers. The numbers are the order in which things happen. When
	<code>render</code> of layer A runs (5), the canvas already holds the background (4) and also the
	land (3), although the land is <em>above</em> layer A: fully opaque layers are drawn first, from the
	top down.
</Figure>
