<script lang="ts">
	import Figure from './Figure.svelte';

	const discs = [
		{ cx: 70, cy: 52 },
		{ cx: 110, cy: 52 },
		{ cx: 90, cy: 86 }
	];
	const stripes = [20, 44, 68, 92, 116];
</script>

<Figure
	title="Three overlapping discs blended one by one at 50 percent, compared with the same discs drawn opaque into a texture that is then drawn at 50 percent"
	height={236}
	legend={[['yours', 'the discs']]}
>
	{#snippet drawing(a)}
		<!-- one by one -->
		<text x="110" y="22" text-anchor="middle" class="small strong">
			Each disc at 50 %, in render
		</text>
		<g transform="translate(20 34)">
			<rect width="180" height="136" rx="4" class="box" />
			{#each stripes as y (y)}
				<line x1="0" y1={y} x2="180" y2={y} class="line" />
			{/each}
			{#each discs as disc (disc.cx + disc.cy)}
				<circle cx={disc.cx} cy={disc.cy} r="36" class="yours-solid" style="fill-opacity: 0.5" />
			{/each}
		</g>
		<text x="110" y="190" text-anchor="middle" class="small muted">overlaps are blended twice</text>
		<text x="110" y="206" text-anchor="middle" class="small muted">or three times, and show</text>

		<line x1="228" y1="14" x2="228" y2="222" class="guide" />

		<!-- as a group -->
		<text x="346" y="22" text-anchor="middle" class="small strong">prerender: your texture</text>
		<g transform="translate(256 34)">
			<rect width="180" height="136" rx="4" class="yours" style="fill: none" />
			{#each discs as disc (disc.cx + disc.cy)}
				<circle cx={disc.cx} cy={disc.cy} r="36" class="yours-solid" />
			{/each}
		</g>
		<text x="346" y="190" text-anchor="middle" class="small muted">the discs, fully opaque,</text>
		<text x="346" y="206" text-anchor="middle" class="small muted">
			on a transparent background
		</text>

		<line x1="444" y1="102" x2="504" y2="102" class="yours-line" marker-end={a.yours} />
		<text x="474" y="92" text-anchor="middle" class="small">× 0.5</text>

		<text x="604" y="22" text-anchor="middle" class="small strong">
			render: the texture at 50 %
		</text>
		<g transform="translate(514 34)">
			<rect width="180" height="136" rx="4" class="box" />
			{#each stripes as y (y)}
				<line x1="0" y1={y} x2="180" y2={y} class="line" />
			{/each}
			<g opacity="0.5">
				{#each discs as disc (disc.cx + disc.cy)}
					<circle cx={disc.cx} cy={disc.cy} r="36" class="yours-solid" />
				{/each}
			</g>
		</g>
		<text x="604" y="190" text-anchor="middle" class="small muted">one shape, faded evenly:</text>
		<text x="604" y="206" text-anchor="middle" class="small muted">
			the map shows through alike
		</text>
	{/snippet}
	The lines stand for the map underneath. On the left they are fainter where discs overlap; on the right
	they show through the whole shape equally.
</Figure>
