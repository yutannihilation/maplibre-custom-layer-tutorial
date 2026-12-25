<script lang="ts">
	import Figure from './Figure.svelte';

	const frames = [250, 338, 426];
</script>

<Figure
	title="When MapLibre calls the hooks of a custom layer: onAdd once, prerender and render in every frame, onRemove once"
	height={236}
	legend={[
		['yours', 'your hooks'],
		['ml', 'what the map does']
	]}
>
	{#snippet drawing(a)}
		<!-- what the map does -->
		<rect x="20" y="20" width="170" height="34" rx="5" class="ml" />
		<text x="105" y="42" text-anchor="middle" class="mono">map.addLayer(layer)</text>

		{#each frames as x, index (x)}
			<rect {x} y="20" width="78" height="34" rx="5" class="ml" />
			<text x={x + 39} y="42" text-anchor="middle">frame {index + 1}</text>
		{/each}
		<text x="522" y="42" class="strong">…</text>

		<rect x="550" y="20" width="150" height="34" rx="5" class="ml" />
		<text x="625" y="42" text-anchor="middle" class="mono">map.removeLayer(id)</text>

		<!-- your hooks -->
		<line x1="105" y1="56" x2="105" y2="102" class="line" marker-end={a.ink} />
		<rect x="40" y="106" width="130" height="34" rx="5" class="yours" />
		<text x="105" y="128" text-anchor="middle" class="mono strong">onAdd(map, gl)</text>
		<text x="105" y="160" text-anchor="middle" class="small">once</text>
		<text x="105" y="176" text-anchor="middle" class="small muted">create programs,</text>
		<text x="105" y="191" text-anchor="middle" class="small muted">buffers, textures</text>

		{#each frames as x (x)}
			<line x1={x + 39} y1="56" x2={x + 39} y2="76" class="line" marker-end={a.ink} />
			<rect {x} y="80" width="78" height="26" rx="5" class="yours dashed" />
			<text x={x + 39} y="97" text-anchor="middle" class="mono">prerender</text>
			<rect {x} y="114" width="78" height="26" rx="5" class="yours" />
			<text x={x + 39} y="131" text-anchor="middle" class="mono strong">render</text>
		{/each}
		<text x="377" y="160" text-anchor="middle" class="small">in every frame the map draws</text>
		<text x="377" y="176" text-anchor="middle" class="small muted">
			from never to the display's refresh rate;
		</text>
		<text x="377" y="191" text-anchor="middle" class="small muted">
			prerender only if the layer defines it
		</text>

		<line x1="625" y1="56" x2="625" y2="102" class="line" marker-end={a.ink} />
		<rect x="555" y="106" width="140" height="34" rx="5" class="yours" />
		<text x="625" y="128" text-anchor="middle" class="mono strong">onRemove(map, gl)</text>
		<text x="625" y="160" text-anchor="middle" class="small">once</text>
		<text x="625" y="176" text-anchor="middle" class="small muted">delete them,</text>
		<text x="625" y="191" text-anchor="middle" class="small muted">stop timers</text>

		<!-- time -->
		<line x1="20" y1="216" x2="700" y2="216" class="guide" marker-end={a.ink} />
		<text x="20" y="230" class="small muted">time</text>
	{/snippet}
	The life of a custom layer. MapLibre calls <code>onAdd</code> from inside
	<code>addLayer</code>, then <code>render</code> once in every frame it draws, for as long as the layer
	is in the style.
</Figure>
