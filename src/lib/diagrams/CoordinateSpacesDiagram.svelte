<script lang="ts">
	import Figure from './Figure.svelte';

	const boxX = (index: number) => 20 + index * 180;
</script>

<Figure
	title="The coordinate spaces a vertex passes through, from longitude and latitude to drawing buffer pixels"
	height={222}
	legend={['yours', ['alt', 'the GPU']]}
>
	{#snippet drawing(a)}
		<!-- 1: longitude and latitude -->
		<rect x={boxX(0)} y="16" width="140" height="124" rx="6" class="box" />
		<g transform="translate({boxX(0) + 70} 56)">
			<circle r="24" class="line" />
			<ellipse rx="10" ry="24" class="guide" />
			<line x1="-24" y1="0" x2="24" y2="0" class="guide" />
		</g>
		<text x={boxX(0) + 70} y="106" text-anchor="middle" class="strong">longitude, latitude</text>
		<text x={boxX(0) + 70} y="124" text-anchor="middle" class="small muted">degrees</text>

		<!-- 2: mercator -->
		<rect x={boxX(1)} y="16" width="140" height="124" rx="6" class="yours" />
		<g transform="translate({boxX(1) + 46} 32)">
			<rect width="48" height="48" class="line" />
			<circle r="3" class="yours-solid" />
			<line x1="0" y1="0" x2="26" y2="0" class="yours-line" marker-end={a.yours} />
			<line x1="0" y1="0" x2="0" y2="26" class="yours-line" marker-end={a.yours} />
		</g>
		<text x={boxX(1) + 70} y="106" text-anchor="middle" class="strong">mercator</text>
		<text x={boxX(1) + 70} y="124" text-anchor="middle" class="small muted">0..1, y down</text>

		<!-- 3: clip space -->
		<rect x={boxX(2)} y="16" width="140" height="124" rx="6" class="alt" />
		<g transform="translate({boxX(2) + 70} 56)">
			<rect x="-24" y="-24" width="48" height="48" class="line" />
			<circle r="3" class="alt-solid" />
			<line x1="0" y1="0" x2="20" y2="0" class="alt-line" marker-end={a.alt} />
			<line x1="0" y1="0" x2="0" y2="-20" class="alt-line" marker-end={a.alt} />
		</g>
		<text x={boxX(2) + 70} y="106" text-anchor="middle" class="strong">clip space</text>
		<text x={boxX(2) + 70} y="124" text-anchor="middle" class="small muted">−1..1, y up</text>

		<!-- 4: drawing buffer -->
		<rect x={boxX(3)} y="16" width="140" height="124" rx="6" class="alt" />
		<g transform="translate({boxX(3) + 46} 32)">
			<rect width="48" height="48" class="line" />
			{#each [12, 24, 36] as offset (offset)}
				<line x1={offset} y1="0" x2={offset} y2="48" class="guide" />
				<line x1="0" y1={offset} x2="48" y2={offset} class="guide" />
			{/each}
			<circle cx="0" cy="48" r="3" class="alt-solid" />
			<line x1="0" y1="48" x2="26" y2="48" class="alt-line" marker-end={a.alt} />
			<line x1="0" y1="48" x2="0" y2="22" class="alt-line" marker-end={a.alt} />
		</g>
		<text x={boxX(3) + 70} y="106" text-anchor="middle" class="strong">drawing buffer</text>
		<text x={boxX(3) + 70} y="124" text-anchor="middle" class="small muted">pixels, y up</text>

		<!-- the three steps between them -->
		{#each [0, 1, 2] as index (index)}
			{@const x = boxX(index) + 140}
			<line
				x1={x + 3}
				y1="78"
				x2={x + 37}
				y2="78"
				class={index === 2 ? 'alt-line' : 'yours-line'}
				marker-end={index === 2 ? a.alt : a.yours}
			/>
			<line x1={x + 20} y1="84" x2={x + 20} y2="154" class="guide dashed" />
		{/each}
		<text x={boxX(0) + 160} y="172" text-anchor="middle" class="mono">MercatorCoordinate</text>
		<text x={boxX(0) + 160} y="188" text-anchor="middle" class="mono">.fromLngLat()</text>
		<text x={boxX(0) + 160} y="206" text-anchor="middle" class="small muted">
			in JavaScript, once
		</text>

		<text x={boxX(1) + 160} y="172" text-anchor="middle" class="mono">u_matrix * a_pos</text>
		<text x={boxX(1) + 160} y="188" text-anchor="middle" class="small">with mainMatrix</text>
		<text x={boxX(1) + 160} y="206" text-anchor="middle" class="small muted">
			in your vertex shader
		</text>

		<text x={boxX(2) + 160} y="172" text-anchor="middle" class="small">divide by w,</text>
		<text x={boxX(2) + 160} y="188" text-anchor="middle" class="small">scale to the viewport</text>
		<text x={boxX(2) + 160} y="206" text-anchor="middle" class="small muted">done by the GPU</text>
	{/snippet}
	What a custom layer touches on the way to the screen: one conversion in JavaScript and one matrix multiplication
	in the vertex shader. Tile coordinates and world pixels, from the table above, are MapLibre's own detours
	and do not appear.
</Figure>
