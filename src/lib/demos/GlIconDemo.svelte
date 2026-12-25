<script lang="ts">
	import type { Map } from 'maplibre-gl';
	import DemoMap from '#lib/components/DemoMap.svelte';
	import { createPulsingIcon } from './gl-icon';

	function onready(map: Map) {
		map.addImage('pulse', createPulsingIcon(map), { pixelRatio: 2 });
		map.addSource('cities', {
			type: 'geojson',
			data: {
				type: 'MultiPoint',
				coordinates: [
					[141.35, 43.06],
					[139.69, 35.69],
					[135.5, 34.69],
					[130.4, 33.59]
				]
			}
		});
		map.addLayer({
			id: 'cities',
			type: 'symbol',
			source: 'cities',
			layout: { 'icon-image': 'pulse', 'icon-allow-overlap': true }
		});
		// map.remove() does not call an image's onRemove either, so the image is
		// removed by hand, after the layer that uses it
		return () => {
			// After a lost WebGL context the map has no style, and with it neither
			// the layer nor the image: removing them then would throw
			if (!map.getLayer('cities')) return;
			map.removeLayer('cities');
			map.removeImage('pulse');
		};
	}
</script>

<DemoMap {onready} options={{ center: [137, 38], zoom: 4 }} height={320} />
