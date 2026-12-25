<script lang="ts">
	import Figure from './Figure.svelte';

	const panelX = (index: number) => 16 + index * 176;
	const land =
		'M14 62 C22 30 52 18 78 30 C104 12 138 30 132 58 C126 84 92 82 70 74 C46 88 18 84 14 62 Z';
	const panels = [
		{ title: 'canvas, as render starts', note: ['the layers below', 'are already drawn'] },
		{ title: 'your texture', note: ['copyTexSubImage2D:', 'a copy of the canvas'], yours: true },
		{ title: 'canvas, after render', note: ['the copy, drawn back', 'through your shader'] },
		{ title: 'canvas, end of frame', note: ['the layers above', 'are painted on top'] }
	];
</script>

<Figure
	title="The four states of a post-processing layer: the canvas as render starts, the copy in a texture, the canvas after the effect is drawn, and the canvas after the layers above"
	height={208}
	legend={[
		['yours', 'yours: the texture and the effect'],
		['ml', 'drawn by MapLibre']
	]}
>
	{#snippet drawing(a)}
		<defs>
			<clipPath id="{a.id}-lens"><circle cx="92" cy="50" r="30" /></clipPath>
		</defs>
		{#each panels as panel, index (panel.title)}
			{@const x = panelX(index)}
			<text x={x + 76} y="22" text-anchor="middle" class="small strong">
				{index + 1}. {panel.title}
			</text>
			<g transform="translate({x} 34)">
				<rect width="152" height="100" rx="4" class={panel.yours ? 'yours' : 'box'} />
				<path d={land} class="ml" />
				{#if index >= 2}
					<!-- the effect: the same pixels, without their colour -->
					<g clip-path="url(#{a.id}-lens)">
						<rect
							width="152"
							height="100"
							style="fill: var(--color-slate-500); fill-opacity: 0.35"
						/>
						<path d={land} class="box" style="fill-opacity: 1" />
					</g>
					<circle cx="92" cy="50" r="30" class="yours-line" />
				{/if}
				{#if index === 3}
					<text x="46" y="56" class="strong">Aa</text>
					<text x="94" y="46" class="strong">Bb</text>
				{/if}
			</g>
			{#each panel.note as line, row (row)}
				<text x={x + 76} y={156 + row * 16} text-anchor="middle" class="small muted">{line}</text>
			{/each}
			{#if index > 0}
				<line
					x1={x - 20}
					y1="84"
					x2={x - 4}
					y2="84"
					class={index === 3 ? 'ml-line' : 'yours-line'}
					marker-end={index === 3 ? a.ml : a.yours}
				/>
			{/if}
		{/each}
	{/snippet}
	Steps 2 and 3 happen inside one <code>render</code> call. The labels of step 4 were not on the canvas
	when the copy was made, so the effect does not touch them.
</Figure>
