<script lang="ts">
	import { addProjection, removeProjection, Marker, type Map, type MapOptions } from 'maplibre-gl';
	import DemoMap from '#lib/components/DemoMap.svelte';
	import { addCustomLayer } from './add-custom-layer';
	import { createGraticuleLayer, equirectangular } from './custom-crs';

	const tokyo: [number, number] = [139.69, 35.69];
	const london: [number, number] = [-0.13, 51.51];

	let variant = $state('');

	// Runs in the browser, right before the map is created
	function options(): Partial<MapOptions> {
		// Registration is global to the page, and registering a name twice throws
		removeProjection(equirectangular.name);
		addProjection(equirectangular);
		return {
			// No tile source: a registered CRS takes tiles that were cut in its own
			// grid, and the demo tiles are cut in mercator's
			style: {
				version: 8,
				projection: { type: equirectangular.name },
				sources: {},
				layers: [{ id: 'background', type: 'background', paint: { 'background-color': '#eef3f8' } }]
			},
			center: [60, 30],
			zoom: 1.2
		};
	}

	function onready(map: Map) {
		const graticule = createGraticuleLayer(equirectangular, { from: tokyo, to: london });
		// Wrap render() to read the variant name MapLibre passes on this projection
		const render = graticule.render;
		graticule.render = (gl, args) => {
			variant = args.shaderData.variantName;
			render.call(graticule, gl, args);
		};
		addCustomLayer(map, graticule);

		// Markers are placed by MapLibre from lng/lat; the layer's line ends should meet them
		new Marker().setLngLat(tokyo).addTo(map);
		new Marker().setLngLat(london).addTo(map);
	}
</script>

<DemoMap {options} {onready} height={360}>
	<span class="demo-readout">
		projection: "{equirectangular.name}" · shaderData.variantName: "{variant}"
	</span>
</DemoMap>
