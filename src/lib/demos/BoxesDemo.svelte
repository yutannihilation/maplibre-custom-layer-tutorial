<script lang="ts">
	import type { Map } from 'maplibre-gl';
	import DemoMap from '#lib/components/DemoMap.svelte';
	import { addCustomLayer } from './add-custom-layer';
	import { createBoxesLayer, type Box } from './boxes';

	const center: [number, number] = [141.3566, 43.0611];
	// Roughly 40 m in degrees of longitude and latitude at Sapporo
	const [dx, dy] = [0.00049, 0.00036];

	// A 3 × 3 block: custom boxes and fill-extrusion buildings alternate
	const boxes: Box[] = [];
	const buildings: {
		type: 'Feature';
		properties: { height: number };
		geometry: { type: 'Polygon'; coordinates: number[][][] };
	}[] = [];
	for (let row = -1; row <= 1; row++) {
		for (let column = -1; column <= 1; column++) {
			const [lng, lat] = [center[0] + column * dx, center[1] + row * dy];
			const height = 20 + 25 * ((row + column + 2) % 3);
			if ((row + column) % 2 === 0) {
				boxes.push({ center: [lng, lat], size: 26, height, color: [0.95, 0.45, 0.2] });
			} else {
				const [w, h] = [dx * 0.33, dy * 0.33];
				buildings.push({
					type: 'Feature',
					properties: { height },
					geometry: {
						type: 'Polygon',
						coordinates: [
							[
								[lng - w, lat - h],
								[lng + w, lat - h],
								[lng + w, lat + h],
								[lng - w, lat + h],
								[lng - w, lat - h]
							]
						]
					}
				});
			}
		}
	}

	let renderingMode = $state<'2d' | '3d'>('2d');
	let map: Map | undefined;

	function addBoxes() {
		if (!map) return;
		if (map.getLayer('boxes')) map.removeLayer('boxes');
		// On top of the buildings in the layer order, whatever the mode
		addCustomLayer(map, createBoxesLayer(renderingMode, boxes));
	}

	function onready(readyMap: Map) {
		map = readyMap;
		map.addSource('buildings', {
			type: 'geojson',
			data: { type: 'FeatureCollection', features: buildings }
		});
		map.addLayer({
			id: 'buildings',
			type: 'fill-extrusion',
			source: 'buildings',
			paint: {
				'fill-extrusion-color': '#6b8fd6',
				'fill-extrusion-height': ['get', 'height']
			}
		});
		addBoxes();
	}

	function setMode(mode: '2d' | '3d') {
		renderingMode = mode;
		addBoxes();
	}
</script>

<DemoMap
	{onready}
	options={{ center, zoom: 17.2, pitch: 62, bearing: 25, maxPitch: 80 }}
	height={420}
>
	<span>renderingMode of the orange boxes</span>
	<button aria-pressed={renderingMode === '2d'} onclick={() => setMode('2d')}>"2d"</button>
	<button aria-pressed={renderingMode === '3d'} onclick={() => setMode('3d')}>"3d"</button>
	<span>Blue buildings are a fill-extrusion layer. Rotate with a right-button drag.</span>
</DemoMap>
