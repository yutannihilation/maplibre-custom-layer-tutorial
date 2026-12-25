<script lang="ts">
	import Figure from './Figure.svelte';

	// A circle of 12 m radius in Sapporo, in mercator coordinates, as float64
	const lat = 43.06;
	const centre = {
		x: (141.35 + 180) / 360,
		y: (1 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / Math.PI) / 2
	};
	const meter = 1 / (40075016.686 * Math.cos((lat * Math.PI) / 180));
	const radius = 12 * meter;
	const vertices = Array.from({ length: 96 }, (_, i) => {
		const angle = (i / 96) * 2 * Math.PI;
		return { dx: radius * Math.cos(angle), dy: radius * Math.sin(angle) };
	});

	// Math.fround rounds to the nearest float32: what storing into a Float32Array does
	const absolute = vertices.map(({ dx, dy }) => ({
		dx: Math.fround(centre.x + dx) - centre.x,
		dy: Math.fround(centre.y + dy) - centre.y
	}));
	const offsets = vertices.map(({ dx, dy }) => ({ dx: Math.fround(dx), dy: Math.fround(dy) }));

	// Neighbouring float32 values are 2^-24 apart from 0.5 to 1 (x) and 2^-25 apart from 0.25 to 0.5 (y)
	const stepX = 2 ** -24;
	const stepY = 2 ** -25;
	const reach = 1.3 * radius;
	const gridLines = (around: number, step: number) => {
		const lines: number[] = [];
		for (let v = Math.ceil((around - reach) / step) * step; v <= around + reach; v += step) {
			lines.push(v - around);
		}
		return lines;
	};
	const gridX = gridLines(centre.x, stepX);
	const gridY = gridLines(centre.y, stepY);

	const scale = 92 / radius; // the circle is 92 units in radius on the page
	const path = (points: { dx: number; dy: number }[]) =>
		points
			.map(
				({ dx, dy }, i) =>
					`${i === 0 ? 'M' : 'L'}${(dx * scale).toFixed(2)} ${(dy * scale).toFixed(2)}`
			)
			.join(' ') + ' Z';
</script>

<Figure
	title="A 12 metre circle stored as absolute float32 coordinates becomes a staircase; stored as float32 offsets from an origin it stays round"
	height={316}
	legend={[['yours', 'the vertices as the GPU receives them']]}
>
	{#snippet drawing()}
		<text x="180" y="22" text-anchor="middle" class="strong">
			Absolute positions in a Float32Array
		</text>
		<text x="540" y="22" text-anchor="middle" class="strong">
			Offsets from an origin in a Float32Array
		</text>

		<!-- left: the float32 grid, and the vertices snapped to it -->
		<g transform="translate(180 164)">
			{#each gridX as dx (dx)}
				<line
					x1={dx * scale}
					y1={-reach * scale}
					x2={dx * scale}
					y2={reach * scale}
					class="guide"
				/>
			{/each}
			{#each gridY as dy (dy)}
				<line
					x1={-reach * scale}
					y1={dy * scale}
					x2={reach * scale}
					y2={dy * scale}
					class="guide"
				/>
			{/each}
			<circle r="92" class="line dashed" style="stroke-width: 1" />
			<path d={path(absolute)} class="yours-line" />
		</g>
		<text x="180" y="304" text-anchor="middle" class="small muted">
			grid lines: the only values a float32 can hold here
		</text>

		<!-- right: the same circle from small numbers -->
		<g transform="translate(540 164)">
			<circle r="92" class="line dashed" style="stroke-width: 1" />
			<path d={path(offsets)} class="yours-line" />
			<circle r="3.5" class="ink" />
			<text x="0" y="-12" text-anchor="middle" class="small">origin, kept in float64</text>
			<line x1="0" y1="0" x2="92" y2="0" class="guide" />
			<text x="46" y="16" text-anchor="middle" class="small muted">12 m</text>
		</g>
		<text x="540" y="304" text-anchor="middle" class="small muted">
			the grid of the offsets is far too fine to draw
		</text>
	{/snippet}
	Both shapes are computed here with <code>Math.fround</code>, the rounding a
	<code>Float32Array</code> applies, from the same 96 float64 vertices. The dashed line is the true
	circle. The grid is twice as fine in <code>y</code> because Sapporo's <code>y</code> is below 0.5, where
	neighbouring float32 values are half as far apart.
</Figure>
