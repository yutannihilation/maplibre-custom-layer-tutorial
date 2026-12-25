<script lang="ts">
	import type { Map } from 'maplibre-gl';
	import DemoMap from '#lib/components/DemoMap.svelte';
	import { addCustomLayer } from './add-custom-layer';
	import { createLensLayer, effects, type Effect, type LensLayer } from './lens';

	let effect = $state<Effect>('grayscale');
	let onTop = $state(true);
	let map: Map | undefined;
	let layer: LensLayer | undefined;

	function addLens() {
		if (!map) return;
		if (map.getLayer('lens')) map.removeLayer('lens');
		layer = createLensLayer();
		layer.setEffect(effect);
		// Either above every layer, or below the labels
		addCustomLayer(map, layer, onTop ? undefined : 'geolines-label');
	}

	function onready(readyMap: Map) {
		map = readyMap;
		addLens();
		// The pointer moving is an input the map knows nothing about, so the
		// layer asks for a frame itself (in setCenter)
		map.on('mousemove', (event) => layer?.setCenter(event.point));
	}

	function setEffect(next: Effect) {
		effect = next;
		layer?.setEffect(next);
	}

	function setOnTop(value: boolean) {
		onTop = value;
		addLens();
	}
</script>

<DemoMap {onready} options={{ center: [12, 48], zoom: 3.6 }}>
	<span>effect</span>
	{#each effects as value (value)}
		<button aria-pressed={effect === value} onclick={() => setEffect(value)}>{value}</button>
	{/each}
	<span>layer position</span>
	<button aria-pressed={onTop} onclick={() => setOnTop(true)}>on top</button>
	<button aria-pressed={!onTop} onclick={() => setOnTop(false)}>below the labels</button>
	<span>Move the pointer over the map.</span>
</DemoMap>
