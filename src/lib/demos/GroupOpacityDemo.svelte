<script lang="ts">
	import type { Map } from 'maplibre-gl';
	import DemoMap from '#lib/components/DemoMap.svelte';
	import { addCustomLayer } from './add-custom-layer';
	import { createDiscsLayer, type DiscsLayer } from './group-opacity';

	let offscreen = $state(true);
	let opacity = $state(0.5);
	let layer: DiscsLayer | undefined;

	function onready(map: Map) {
		layer = createDiscsLayer();
		addCustomLayer(map, layer, 'countries-label');
	}

	function setOffscreen(value: boolean) {
		offscreen = value;
		layer?.setOffscreen(value);
	}
</script>

<DemoMap {onready} options={{ center: [9.75, 50.8], zoom: 4.6 }} height={340}>
	<button aria-pressed={offscreen} onclick={() => setOffscreen(true)}>
		prerender() into a texture, then fade
	</button>
	<button aria-pressed={!offscreen} onclick={() => setOffscreen(false)}>fade each disc</button>
	<label>
		opacity
		<input
			type="range"
			min="0"
			max="1"
			step="0.05"
			bind:value={opacity}
			oninput={() => layer?.setOpacity(opacity)}
		/>
	</label>
</DemoMap>
