<script lang="ts">
	import type { Map } from 'maplibre-gl';
	import DemoMap from '#lib/components/DemoMap.svelte';
	import { addCustomLayer } from './add-custom-layer';
	import { createTraceLayer } from './frame-trace';

	let frames = $state(0);
	let trace = $state.raw<string[]>([]);
	let events = $state.raw<string[]>([]);
	let map: Map | undefined;

	function onready(readyMap: Map) {
		map = readyMap;
		let current: string[] = [];
		const report = (message: string) => current.push(message);

		const onRender = () => {
			frames += 1;
			trace = [...current, "map fires 'render'"];
			current = [];
		};
		const onIdle = () => (events = [`map fires 'idle' after frame ${frames}`]);

		// "below" sits under the country polygons, "above" on top of everything
		addCustomLayer(map, createTraceLayer('below', report, { prerender: true }), 'countries-fill');
		addCustomLayer(map, createTraceLayer('above', report, { prerender: true }));
		map.on('render', onRender);
		map.on('idle', onIdle);
	}
</script>

<DemoMap {onready} height={260}>
	<button onclick={() => map?.triggerRepaint()}>map.triggerRepaint()</button>
	<span class="demo-readout">frames rendered: {frames}</span>
	<pre class="demo-log">{trace.join('\n') || 'waiting for the first frame…'}
{events.join('\n')}</pre>
</DemoMap>
