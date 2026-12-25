<script lang="ts">
	import Figure from './Figure.svelte';

	// One second on a 60 Hz display: 540 units, 9 per refresh
	const x = (seconds: number) => 168 + seconds * 540;
	const refreshes = Array.from({ length: 60 }, (_, i) => i / 60);
	const drag = { from: 0.4, to: 0.62 };
	const rows = [
		{
			label: 'never ask',
			note: "MapLibre's frames only",
			frames: refreshes.filter((t) => t >= drag.from && t <= drag.to),
			yours: false
		},
		{ label: 'every frame', note: '60 frames a second', frames: refreshes, yours: true },
		{
			label: '10 fps timer',
			note: '10 frames a second',
			frames: Array.from({ length: 10 }, (_, i) => i / 10),
			yours: true
		}
	];
	const rowY = (index: number) => 46 + index * 58;
</script>

<Figure
	title="The frames drawn in one second under the three repaint strategies of the demo"
	height={232}
	legend={[
		['yours', 'a frame your layer asked for'],
		['ml', 'a frame MapLibre needed anyway']
	]}
>
	{#snippet drawing()}
		{#each rows as row, index (row.label)}
			{@const y = rowY(index)}
			<text x="20" y={y + 4} class="strong">{row.label}</text>
			<text x="20" y={y + 20} class="small muted">{row.note}</text>
			<line x1={x(0)} y1={y + 12} x2={x(1)} y2={y + 12} class="guide" />
			{#if index === 0}
				<rect
					x={x(drag.from) - 4}
					y={y - 16}
					width={x(drag.to) - x(drag.from) + 8}
					height="34"
					rx="4"
					class="box"
				/>
				<text x={x((drag.from + drag.to) / 2)} y={y - 22} text-anchor="middle" class="small">
					you drag the map
				</text>
			{/if}
			{#each row.frames as frame (frame)}
				<line
					x1={x(frame)}
					y1={y - 8}
					x2={x(frame)}
					y2={y + 12}
					class={row.yours ? 'yours-line' : 'ml-line'}
				/>
			{/each}
		{/each}

		<text x={x(0)} y="218" text-anchor="middle" class="small muted">0 s</text>
		<text x={x(0.5)} y="218" text-anchor="middle" class="small muted">0.5 s</text>
		<text x={x(1)} y="218" text-anchor="middle" class="small muted">1 s</text>
	{/snippet}
	Each stroke is one frame, and each frame redraws the whole map. With "never ask" the radar only moves
	while something else, here a drag, makes MapLibre draw.
</Figure>
