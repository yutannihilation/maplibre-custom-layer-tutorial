<script lang="ts">
	import Figure from './Figure.svelte';

	const x = (zoom: number) => 178 + zoom * 37;
	// Measured with a custom layer on 6.22.0: zoom, variantName, projectionTransition
	const measured = [2, 10.9, 11.5, 12.1];
</script>

<Figure
	title="Which shader variant a custom layer gets at each zoom level, for the globe projection and for vertical-perspective"
	height={196}
	legend={[
		['ml', 'the globe variant'],
		['yours', 'zoom levels measured in the table above']
	]}
>
	{#snippet drawing(a)}
		<defs>
			<linearGradient id="{a.id}-blend">
				<stop offset="0" style="stop-color: var(--dg-ml); stop-opacity: 0.55" />
				<stop offset="1" style="stop-color: var(--dg-ml); stop-opacity: 0" />
			</linearGradient>
		</defs>

		<!-- projection: globe -->
		<text x="20" y="62" class="mono">globe</text>
		<rect x={x(0)} y="44" width={x(11) - x(0)} height="28" class="ml" style="fill-opacity: 0.55" />
		<text x={x(5.5)} y="63" text-anchor="middle">globe variant · transition 1</text>
		<rect x={x(11)} y="44" width={x(12) - x(11)} height="28" fill="url(#{a.id}-blend)" />
		<rect x={x(11)} y="44" width={x(14) - x(11)} height="28" class="box" style="fill: none" />
		<text x={x(13)} y="63" text-anchor="middle" class="small">mercator</text>
		<text x={x(11.5)} y="24" text-anchor="middle" class="small">blend: transition 1 → 0</text>
		<line x1={x(11.5)} y1="29" x2={x(11.5)} y2="42" class="guide" />

		{#each measured as zoom (zoom)}
			<circle cx={x(zoom)} cy="72" r="4" class="yours-solid" />
		{/each}

		<!-- projection: vertical-perspective -->
		<text x="20" y="122" class="mono">vertical-perspective</text>
		<rect x={x(0)} y="104" width={x(14) - x(0)} height="28" class="ml" style="fill-opacity: 0.55" />
		<text x={x(7)} y="123" text-anchor="middle">globe variant at every zoom</text>

		<!-- zoom axis -->
		<line x1={x(0)} y1="150" x2={x(14)} y2="150" class="line" style="stroke-width: 1" />
		{#each [0, 2, 4, 6, 8, 10, 11, 12, 14] as zoom (zoom)}
			<line x1={x(zoom)} y1="146" x2={x(zoom)} y2="154" class="line" style="stroke-width: 1" />
			<text x={x(zoom)} y="170" text-anchor="middle" class="small muted">{zoom}</text>
		{/each}
		<text x="20" y="170" class="small muted">zoom</text>
		<text x="20" y="24" class="small muted">the map's projection</text>
	{/snippet}
	On a map whose projection is <code>globe</code>, zooming past 11 fades the sphere into the plane,
	and from zoom 12 the frame is drawn with the mercator variant.
</Figure>
