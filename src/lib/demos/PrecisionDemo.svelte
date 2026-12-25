<script lang="ts">
	import { ScaleControl, type Map } from 'maplibre-gl';
	import DemoMap from '#lib/components/DemoMap.svelte';
	import { addCustomLayer } from './add-custom-layer';
	import { createPrecisionLayer, type PrecisionLayer, type PrecisionMode } from './precision';

	// Sapporo TV Tower
	const location: [number, number] = [141.3566, 43.0611];

	let mode = $state<PrecisionMode>('absolute');
	let layer: PrecisionLayer | undefined;

	function onready(map: Map) {
		layer = createPrecisionLayer(location);
		addCustomLayer(map, layer);
		map.addControl(new ScaleControl({ maxWidth: 120 }));
	}

	function setMode(next: PrecisionMode) {
		mode = next;
		layer?.setMode(next);
	}
</script>

<DemoMap {onready} options={{ center: location, zoom: 19.4, maxZoom: 23 }} height={340}>
	<span>Vertex positions:</span>
	<button aria-pressed={mode === 'absolute'} onclick={() => setMode('absolute')}>
		absolute mercator
	</button>
	<button aria-pressed={mode === 'relative'} onclick={() => setMode('relative')}>
		relative to an origin
	</button>
	<span>Drag the map slowly to see the difference in motion.</span>
</DemoMap>
