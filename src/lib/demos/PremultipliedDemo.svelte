<script lang="ts">
	import DemoMap from '#lib/components/DemoMap.svelte';
	import { addCustomLayer } from './add-custom-layer';
	import { createPremultipliedLayer } from './premultiplied';
</script>

<DemoMap
	options={{ center: [3, 48], zoom: 3 }}
	height={300}
	onready={(map) => {
		addCustomLayer(map, createPremultipliedLayer());
	}}
>
	<span>Left: straight alpha (wrong). Right: premultiplied alpha (right).</span>
</DemoMap>
