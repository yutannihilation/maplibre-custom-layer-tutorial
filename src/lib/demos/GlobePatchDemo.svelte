<script lang="ts">
	import type { Map } from 'maplibre-gl';
	import DemoMap from '#lib/components/DemoMap.svelte';
	import { addCustomLayer } from './add-custom-layer';
	import { createPatchLayer, type PatchLayer } from './globe-patch';

	let projection = $state<'globe' | 'mercator'>('globe');
	let cells = $state(1);
	let variant = $state('');
	let transition = $state('');
	let map: Map | undefined;
	let layer: PatchLayer | undefined;

	function onready(readyMap: Map) {
		map = readyMap;
		map.setProjection({ type: projection });
		layer = createPatchLayer();
		addCustomLayer(map, layer, 'countries-label');
		const onRender = () => {
			variant = layer?.variant ?? '';
			transition = `zoom ${readyMap.getZoom().toFixed(1)}`;
		};
		map.on('render', onRender);
	}

	function setProjection(type: 'globe' | 'mercator') {
		projection = type;
		map?.setProjection({ type });
	}

	function setCells(value: number) {
		cells = value;
		layer?.setSubdivision(value);
	}
</script>

<DemoMap {onready} options={{ center: [0, 25], zoom: 1.4 }} height={420}>
	<span>projection</span>
	<button aria-pressed={projection === 'globe'} onclick={() => setProjection('globe')}>
		globe
	</button>
	<button aria-pressed={projection === 'mercator'} onclick={() => setProjection('mercator')}>
		mercator
	</button>
	<span>mesh</span>
	{#each [1, 4, 32] as value (value)}
		<button aria-pressed={cells === value} onclick={() => setCells(value)}>
			{value} × {value}
		</button>
	{/each}
	<span class="demo-readout">shaderData.variantName: "{variant}" at {transition}</span>
</DemoMap>
