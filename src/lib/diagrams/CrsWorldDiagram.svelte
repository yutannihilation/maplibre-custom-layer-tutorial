<script lang="ts">
	import Figure from './Figure.svelte';
</script>

<Figure
	title="How the tile matrix set of the equirectangular demo maps CRS coordinates to the unit square of world coordinates"
	height={302}
	legend={[
		['yours', 'what your layer computes'],
		['ml', 'the world in this projection']
	]}
>
	{#snippet drawing(a)}
		<!-- left: the CRS plane -->
		<text x="150" y="22" text-anchor="middle" class="strong">The CRS plane, in meters</text>
		<rect x="50" y="56" width="200" height="200" class="box dashed" />
		<rect x="50" y="106" width="200" height="100" class="ml" />
		<text x="150" y="152" text-anchor="middle" class="small">the world:</text>
		<text x="150" y="168" text-anchor="middle" class="small">360° wide, 180° tall</text>
		<text x="150" y="86" text-anchor="middle" class="small muted">empty</text>
		<text x="150" y="236" text-anchor="middle" class="small muted">empty</text>

		<circle cx="50" cy="56" r="4.5" class="yours-solid" />
		<text x="50" y="44" class="mono yours-ink">origin</text>
		<text x="102" y="44" class="small muted">top-left of tile 0/0/0</text>

		<line
			x1="50"
			y1="270"
			x2="250"
			y2="270"
			class="yours-line"
			marker-start={a.yours}
			marker-end={a.yours}
		/>
		<text x="150" y="288" text-anchor="middle" class="mono yours-ink">extentAtZoom0</text>

		<!-- CRS axes: y up -->
		<line x1="22" y1="256" x2="22" y2="226" class="line" marker-end={a.ink} />
		<text x="22" y="218" text-anchor="middle" class="small muted">y</text>

		<!-- the conversion -->
		<line x1="270" y1="156" x2="446" y2="156" class="yours-line" marker-end={a.yours} />
		<text x="358" y="120" text-anchor="middle" class="mono strong">toWorld()</text>
		<text x="358" y="140" text-anchor="middle" class="small">subtract the origin</text>
		<text x="358" y="176" text-anchor="middle" class="small">divide by the extent</text>
		<text x="358" y="193" text-anchor="middle" class="small">flip y</text>

		<!-- right: world coordinates -->
		<text x="568" y="22" text-anchor="middle" class="strong">World coordinates</text>
		<rect x="468" y="56" width="200" height="200" class="box" />
		<rect x="468" y="106" width="200" height="100" class="ml" />
		<circle cx="468" cy="56" r="4.5" class="yours-solid" />
		<text x="468" y="44" class="mono yours-ink">[0, 0]</text>
		<text x="668" y="274" text-anchor="end" class="mono yours-ink">[1, 1]</text>
		<text x="568" y="152" text-anchor="middle" class="small">the same world,</text>
		<text x="568" y="168" text-anchor="middle" class="small">y from 0.25 to 0.75</text>

		<line x1="686" y1="56" x2="686" y2="96" class="line" marker-end={a.ink} />
		<text x="686" y="112" text-anchor="middle" class="small muted">y</text>
		<text x="468" y="288" class="small muted">what mainMatrix takes</text>
	{/snippet}
	The square of tile 0/0/0 becomes the unit square, with <code>y</code> turned to point down. On a mercator
	map the same square holds the mercator world; here it holds whatever the registered CRS puts in it.
</Figure>
