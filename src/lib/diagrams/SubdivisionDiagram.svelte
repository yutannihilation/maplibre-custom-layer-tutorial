<script lang="ts">
	import Figure from './Figure.svelte';

	// The planet seen from the side: a circle of radius 330 whose centre is below the drawing
	const R = 330;
	const centreY = 424;
	const onSurface = (cx: number, degrees: number) => {
		const angle = (degrees * Math.PI) / 180;
		return { x: cx + R * Math.sin(angle), y: centreY - R * Math.cos(angle) };
	};
	const surface = (cx: number) => {
		const from = onSurface(cx, -31);
		const to = onSurface(cx, 31);
		return {
			arc: `M${from.x} ${from.y} A${R} ${R} 0 0 1 ${to.x} ${to.y}`,
			body: `M${from.x} ${from.y} A${R} ${R} 0 0 1 ${to.x} ${to.y} L${to.x} 206 L${from.x} 206 Z`
		};
	};
	// One edge of the mesh spans 56° of the surface
	const edge = (cx: number, cells: number) =>
		Array.from({ length: cells + 1 }, (_, i) => onSurface(cx, -28 + (56 * i) / cells));
	const panels = [
		{ cx: 185, cells: 1, title: '1 × 1: two vertices on this edge' },
		{ cx: 535, cells: 4, title: '4 × 4: five vertices on the same edge' }
	];
</script>

<Figure
	title="Seen from the side, an edge with two vertices cuts through the planet, while the same edge with five vertices follows the surface"
	height={226}
	legend={[
		['yours', 'vertices and the straight edges between them'],
		['ml', 'the surface of the globe']
	]}
>
	{#snippet drawing(a)}
		{#each panels as panel (panel.cx)}
			{@const points = edge(panel.cx, panel.cells)}
			<text x={panel.cx} y="24" text-anchor="middle" class="strong">{panel.title}</text>
			<path d={surface(panel.cx).body} class="ml" style="stroke: none" />
			<path d={surface(panel.cx).arc} class="ml-line" />
			<polyline points={points.map((p) => `${p.x},${p.y}`).join(' ')} class="yours-line" />
			{#each points as point (point.x)}
				<circle cx={point.x} cy={point.y} r="4" class="yours-solid" />
			{/each}
		{/each}

		<text x="185" y="60" text-anchor="middle" class="small">the surface is up here…</text>
		<line x1="185" y1="66" x2="185" y2="90" class="line" marker-end={a.ink} />
		<text x="185" y="158" text-anchor="middle" class="small">
			…and the edge is drawn down here,
		</text>
		<text x="185" y="174" text-anchor="middle" class="small">inside the planet</text>

		<text x="535" y="158" text-anchor="middle" class="small">each short edge stays</text>
		<text x="535" y="174" text-anchor="middle" class="small">close to the surface</text>
	{/snippet}
	<code>projectTile</code> puts vertices on the sphere, and the GPU joins them with straight lines. The
	side view shows why a large quad sinks into the globe and a subdivided one does not.
</Figure>
