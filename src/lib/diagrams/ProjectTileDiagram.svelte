<script lang="ts">
	import Figure from './Figure.svelte';

	const steps = [
		{ n: 1, lines: ['x, y →', 'longitude,', 'latitude'] },
		{ n: 2, lines: ['angles →', 'a point on a', 'unit sphere'] },
		{ n: 3, lines: ['that point ×', 'the projection', 'matrix'] }
	];
</script>

<Figure
	title="What projectTile does to a mercator position under the mercator variant and under the globe variant"
	height={262}
	legend={['yours', ['ml', "MapLibre's GLSL, pasted into your shader"], ['alt', 'the GPU']]}
>
	{#snippet drawing(a)}
		<!-- in -->
		<rect x="14" y="92" width="138" height="86" rx="6" class="yours" />
		<text x="83" y="124" text-anchor="middle" class="mono strong">a_pos</text>
		<text x="83" y="143" text-anchor="middle" class="small">mercator, 0..1</text>
		<text x="83" y="160" text-anchor="middle" class="small muted">the same vertex data</text>

		<!-- projectTile -->
		<g transform="translate(-22 0)">
			<rect x="208" y="14" width="390" height="234" rx="6" class="ml dashed" />
			<text x="222" y="36" class="mono strong">projectTile(a_pos)</text>

			<text x="222" y="62" class="small muted">mercator variant</text>
			<rect x="222" y="70" width="362" height="38" rx="5" class="ml" />
			<text x="403" y="94" text-anchor="middle">a_pos × the projection matrix</text>

			<text x="222" y="140" class="small muted">globe variant</text>
			{#each steps as step, index (step.n)}
				{@const x = 222 + index * 124}
				<rect {x} y="148" width="114" height="86" rx="5" class="ml" />
				<circle cx={x + 16} cy="165" r="9" class="ml-solid" />
				<text x={x + 16} y="169" text-anchor="middle" class="small strong on-solid">{step.n}</text>
				{#each step.lines as line, row (row)}
					<text x={x + 57} y={190 + row * 15} text-anchor="middle" class="small">{line}</text>
				{/each}
				{#if index > 0}
					<line x1={x - 9} y1="191" x2={x - 1} y2="191" class="ml-line" marker-end={a.ml} />
				{/if}
			{/each}
		</g>

		<line x1="154" y1="118" x2="196" y2="92" class="line" marker-end={a.ink} />
		<line x1="154" y1="152" x2="196" y2="186" class="line" marker-end={a.ink} />

		<!-- out -->
		<line x1="564" y1="92" x2="602" y2="120" class="line" marker-end={a.ink} />
		<line x1="564" y1="186" x2="602" y2="152" class="line" marker-end={a.ink} />
		<rect x="606" y="92" width="100" height="86" rx="6" class="alt" />
		<text x="656" y="126" text-anchor="middle" class="mono">gl_Position</text>
		<text x="656" y="148" text-anchor="middle" class="small">clip space</text>
	{/snippet}
	One call, two bodies. Which one the prelude contains depends on the projection of the frame; the layer's
	own shader text and vertex data are the same for both.
</Figure>
