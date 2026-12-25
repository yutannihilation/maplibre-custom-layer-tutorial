<script lang="ts">
	// Not to scale: the band of the 2D layers is about 0.2 % of the depth range in a ten-layer style.
	const layers = ['layer 0 (bottom)', 'layer 1', 'layer 2', 'layer 3 (top)'];
</script>

<figure class="diagram not-prose">
	<svg viewBox="0 0 720 190" role="img" aria-labelledby="depth-title">
		<title id="depth-title">
			How MapLibre divides the depth range between 3D layers and the layers of the style
		</title>
		<g font-family="ui-sans-serif, system-ui, sans-serif" font-size="13" fill="currentColor">
			<!-- the 3D range -->
			<rect
				x="10"
				y="60"
				width="440"
				height="46"
				rx="4"
				fill="#0ea5e9"
				fill-opacity="0.25"
				stroke="#0ea5e9"
			/>
			<text x="230" y="80" text-anchor="middle" font-weight="600">3D layers</text>
			<text x="230" y="97" text-anchor="middle" font-size="12">real depth from the camera</text>

			<!-- the 2D slices -->
			{#each layers as layer, index (layer)}
				{@const x = 680 - index * 56}
				<rect {x} y="60" width="8" height="46" fill="#e11d48" />
				<text
					x={x + 4}
					y="124"
					font-size="12"
					text-anchor="end"
					transform="rotate(-35 {x + 4} 124)"
				>
					{layer}
				</text>
			{/each}

			<!-- axis -->
			<line x1="10" y1="30" x2="710" y2="30" stroke="currentColor" stroke-opacity="0.5" />
			<text x="10" y="20">0 · nearest</text>
			<text x="710" y="20" text-anchor="end">1 · farthest, the cleared value</text>
			<text x="600" y="52" text-anchor="middle" font-size="12">one fixed depth per 2D layer</text>
		</g>
	</svg>
	<figcaption>
		The depth range of one frame. A 3D layer writes true depth into the large range on the left.
		Every other layer draws all of its pixels at one depth of its own: the higher the layer in the
		style, the nearer.
	</figcaption>
</figure>
