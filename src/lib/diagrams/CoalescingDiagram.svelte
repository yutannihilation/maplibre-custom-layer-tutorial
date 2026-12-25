<script lang="ts">
	import Figure from './Figure.svelte';

	// Five display refreshes, 118 units apart, and the requests that arrive between them
	const refreshX = (index: number) => 190 + index * 118;
	const requests: { at: number; yours?: boolean }[] = [
		{ at: 0.15 },
		{ at: 0.3 },
		{ at: 0.42, yours: true },
		{ at: 0.6 },
		{ at: 0.78, yours: true },
		{ at: 2.5, yours: true },
		...Array.from({ length: 12 }, (_, i) => ({ at: 3.08 + i * 0.07, yours: i % 3 === 0 }))
	];
	const framesAfter = [1, 3, 4];
</script>

<Figure
	title="Many requests for a frame between two display refreshes result in one frame"
	height={150}
	legend={[
		['yours', 'your triggerRepaint() calls'],
		['ml', "MapLibre's own reasons, and the frames"]
	]}
>
	{#snippet drawing()}
		{#each [0, 1, 2, 3, 4] as index (index)}
			<line x1={refreshX(index)} y1="14" x2={refreshX(index)} y2="126" class="guide dashed" />
		{/each}
		<text x={refreshX(4)} y="142" text-anchor="end" class="small muted">
			dashed lines: the display refreshes, 16.7 ms apart at 60 Hz
		</text>

		<text x="20" y="48">requests for a frame</text>
		{#each requests as request (request.at)}
			<circle
				cx={refreshX(0) + request.at * 118}
				cy="44"
				r="4"
				class={request.yours ? 'yours-solid' : 'ml-solid'}
			/>
		{/each}

		<text x="20" y="98">frames drawn</text>
		{#each framesAfter as index (index)}
			<rect x={refreshX(index) + 2} y="80" width="54" height="28" rx="4" class="ml" />
			<text x={refreshX(index) + 29} y="99" text-anchor="middle" class="small">1 frame</text>
		{/each}
	{/snippet}
	Five requests, then one, then twelve: each group becomes a single frame at the next refresh, and the
	refresh with no request before it draws nothing.
</Figure>
