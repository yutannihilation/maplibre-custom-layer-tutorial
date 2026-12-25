<script lang="ts">
	import Figure from './Figure.svelte';

	// The square on the page: mercator 0..1 is drawn from `left`/`top` over `size` units
	const left = 78;
	const top = 34;
	const size = 270;

	const toX = (lng: number) => (lng + 180) / 360;
	const toY = (lat: number) =>
		(1 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / Math.PI) / 2;
	const toLng = (x: number) => x * 360 - 180;
	const toLat = (y: number) => (Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180) / Math.PI;

	const meridians = [-120, -60, 0, 60, 120];
	const parallels = [60, 30, 0, -30, -60];
	const sapporo = { x: toX(141.35), y: toY(43.06) };

	// Follows the pointer while it is over the square (or stays where a finger tapped), and shows
	// Sapporo otherwise
	let pointer = $state<{ x: number; y: number }>();
	const shown = $derived(pointer ?? sapporo);

	function follow(event: PointerEvent & { currentTarget: SVGRectElement }) {
		const box = event.currentTarget.getBoundingClientRect();
		const clamp = (value: number) => Math.min(1, Math.max(0, value));
		pointer = {
			x: clamp((event.clientX - box.left) / box.width),
			y: clamp((event.clientY - box.top) / box.height)
		};
	}

	const degrees = (value: number, positive: string, negative: string) =>
		`${Math.abs(value).toFixed(2)}°${value >= 0 ? positive : negative}`;
</script>

<Figure
	title="The mercator unit square: x from 0 at 180°W to 1 at 180°E, y from 0 at 85.05°N down to 1 at 85.05°S"
	height={336}
>
	{#snippet drawing(a)}
		<!-- graticule -->
		<rect x={left} y={top} width={size} height={size} class="box" />
		{#each meridians as lng (lng)}
			<line
				x1={left + toX(lng) * size}
				y1={top}
				x2={left + toX(lng) * size}
				y2={top + size}
				class="guide"
			/>
		{/each}
		{#each parallels as lat (lat)}
			{@const y = top + toY(lat) * size}
			<line x1={left} y1={y} x2={left + size} y2={y} class="guide" />
			<text x={left - 8} y={y + 4} text-anchor="end" class="small muted">
				{lat === 0 ? '0°' : `${Math.abs(lat)}°${lat > 0 ? 'N' : 'S'}`}
			</text>
		{/each}
		<text x={left - 8} y={top + 4} text-anchor="end" class="small muted">85.05°N</text>
		<text x={left - 8} y={top + size + 4} text-anchor="end" class="small muted">85.05°S</text>
		<text x={left} y={top + size + 20} text-anchor="middle" class="small muted">180°W</text>
		<text x={left + size / 2} y={top + size + 20} text-anchor="middle" class="small muted">0°</text>
		<text x={left + size} y={top + size + 20} text-anchor="middle" class="small muted">180°E</text>

		<!-- the two axes of the unit square -->
		<line
			x1={left}
			y1={top - 10}
			x2={left + size}
			y2={top - 10}
			class="yours-line"
			marker-end={a.yours}
		/>
		<text x={left + 6} y={top - 15} class="mono yours-ink">x = 0</text>
		<text x={left + size - 18} y={top - 15} text-anchor="end" class="mono yours-ink">x = 1</text>
		<line
			x1={left + size + 10}
			y1={top}
			x2={left + size + 10}
			y2={top + size}
			class="yours-line"
			marker-end={a.yours}
		/>
		<text x={left + size + 18} y={top + 12} class="mono yours-ink">y = 0</text>
		<text x={left + size + 18} y={top + size - 2} class="mono yours-ink">y = 1</text>
		<text x={left + size + 18} y={top + size / 2 + 4} class="small muted">y points down</text>

		<!-- the point being read -->
		<line
			x1={left + shown.x * size}
			y1={top}
			x2={left + shown.x * size}
			y2={top + size}
			class="yours-line dashed"
			style="stroke-width: 1"
		/>
		<line
			x1={left}
			y1={top + shown.y * size}
			x2={left + size}
			y2={top + shown.y * size}
			class="yours-line dashed"
			style="stroke-width: 1"
		/>
		<circle cx={left + shown.x * size} cy={top + shown.y * size} r="5" class="yours-solid" />

		<rect
			x={left}
			y={top}
			width={size}
			height={size}
			role="presentation"
			fill="transparent"
			style="cursor: crosshair"
			onpointermove={follow}
			onpointerdown={follow}
			onpointerleave={(event) => {
				// A finger leaves when it lifts: keep the place it tapped
				if (event.pointerType !== 'touch') pointer = undefined;
			}}
		/>

		<!-- read-out -->
		<text x="470" y="76" class="strong">{pointer ? 'At the pointer' : 'Sapporo'}</text>
		<text x="470" y="106" class="small muted">longitude</text>
		<text x="560" y="106" class="mono">{degrees(toLng(shown.x), 'E', 'W')}</text>
		<text x="470" y="128" class="small muted">latitude</text>
		<text x="560" y="128" class="mono">{degrees(toLat(shown.y), 'N', 'S')}</text>
		<line x1="470" y1="142" x2="690" y2="142" class="guide" />
		<text x="470" y="166" class="small muted">mercator x</text>
		<text x="560" y="166" class="mono yours-ink strong">{shown.x.toFixed(4)}</text>
		<text x="470" y="188" class="small muted">mercator y</text>
		<text x="560" y="188" class="mono yours-ink strong">{shown.y.toFixed(4)}</text>

		<text x="470" y="232" class="small muted">Move the pointer over the square, or tap it.</text>
		<text x="470" y="262" class="small">The parallels are 30° apart, and</text>
		<text x="470" y="278" class="small">spread out towards the poles:</text>
		<text x="470" y="294" class="small">that is mercator's stretching.</text>
	{/snippet}
	The whole world as a custom layer sees it. The top-left corner is <code>[0, 0]</code>, and
	<code>y</code> grows towards the south.
</Figure>
