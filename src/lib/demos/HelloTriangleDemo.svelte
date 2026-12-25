<script lang="ts">
	import DemoMap from '#lib/components/DemoMap.svelte';
	import { addCustomLayer } from './add-custom-layer';
	import { createTriangleLayer } from './hello-triangle';
</script>

<DemoMap
	options={{ center: [22, 54], zoom: 3.2 }}
	onready={(map) => {
		// the second argument puts the layer below the country labels
		addCustomLayer(map, createTriangleLayer(), 'countries-label');
	}}
/>
