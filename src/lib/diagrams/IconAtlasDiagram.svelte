<script lang="ts">
	import Figure from './Figure.svelte';

	// A 5 x 4 atlas; the slot at column 3, row 1 is the WebGL image
	const slots = Array.from({ length: 20 }, (_, i) => ({ column: i % 5, row: Math.floor(i / 5) }));
	const mine = { column: 3, row: 1 };
	const cities = [
		{ x: 96, y: 44 },
		{ x: 150, y: 86 },
		{ x: 72, y: 118 },
		{ x: 196, y: 132 }
	];
</script>

<Figure
	title="A WebGL style image draws into one slot of MapLibre's icon atlas, and MapLibre draws that slot at every feature of a symbol layer"
	height={236}
	legend={['yours', 'ml']}
>
	{#snippet drawing(a)}
		<!-- the atlas -->
		<text x="130" y="22" text-anchor="middle" class="small strong">
			MapLibre's icon atlas, one texture
		</text>
		<g transform="translate(20 34)">
			<rect width="220" height="176" rx="4" class="ml" />
			{#each slots as slot (slot.column + slot.row * 5)}
				{@const x = 10 + slot.column * 41}
				{@const y = 8 + slot.row * 41}
				{#if slot.column === mine.column && slot.row === mine.row}
					<rect {x} {y} width="36" height="36" class="yours" />
					<circle cx={x + 18} cy={y + 18} r="6" class="yours-solid" />
					<circle cx={x + 18} cy={y + 18} r="13" class="yours-line" />
				{:else}
					<rect {x} {y} width="36" height="36" class="guide" />
					<rect
						x={x + 10}
						y={y + 10}
						width="16"
						height="16"
						rx="3"
						class="ink"
						style="opacity: 0.35"
					/>
				{/if}
			{/each}
		</g>
		<text x="268" y="76" class="mono yours-ink strong">renderWithWebGL</text>
		<text x="268" y="94" class="small">draws your 64 × 64 slot,</text>
		<text x="268" y="110" class="small">and nothing outside it</text>
		<line x1="262" y1="88" x2="196" y2="88" class="yours-line" marker-end={a.yours} />

		<!-- the map -->
		<line x1="262" y1="160" x2="440" y2="160" class="ml-line" marker-end={a.ml} />
		<text x="350" y="150" text-anchor="middle" class="small">a symbol layer places it</text>
		<text x="350" y="178" text-anchor="middle" class="small muted">
			collisions, rotation, globe
		</text>

		<text x="574" y="22" text-anchor="middle" class="small strong">The map</text>
		<g transform="translate(448 34)">
			<rect width="252" height="176" rx="4" class="box" />
			<path
				d="M20 150 C40 90 70 40 120 30 C170 22 220 60 236 120 C220 150 180 160 140 150 C100 168 50 170 20 150 Z"
				class="ml"
			/>
			{#each cities as city (city.x)}
				<circle cx={city.x} cy={city.y} r="5" class="yours-solid" />
				<circle cx={city.x} cy={city.y} r="11" class="yours-line" />
			{/each}
		</g>
	{/snippet}
	The division of labour for a WebGL style image. You paint one small square; where it appears on the
	map, and how often, is decided by a <code>symbol</code> layer and its source.
</Figure>
