<script lang="ts">
	import type { Map } from 'maplibre-gl';
	import DemoMap from '#lib/components/DemoMap.svelte';
	import { addCustomLayer } from './add-custom-layer';
	import { createRadarLayer, type RadarLayer, type RepaintMode } from './repaint';

	const modes: { value: RepaintMode; label: string }[] = [
		{ value: 'none', label: 'never ask' },
		{ value: 'continuous', label: 'every frame' },
		{ value: 'throttled', label: '10 fps timer' }
	];

	let mode = $state<RepaintMode>('none');
	let perSecond = $state(0);
	let total = $state(0);
	let layer: RadarLayer | undefined;

	function onready(map: Map) {
		layer = createRadarLayer();
		addCustomLayer(map, layer);

		// The counter is read on a slow timer of its own, so that showing it
		// does not itself cause map frames.
		let last = 0;
		const interval = setInterval(() => {
			if (!layer) return;
			perSecond = layer.frames - last;
			total = last = layer.frames;
		}, 1000);
		return () => clearInterval(interval);
	}

	function setMode(next: RepaintMode) {
		mode = next;
		layer?.setMode(next);
	}
</script>

<DemoMap {onready} options={{ center: [2.35, 48.86], zoom: 3.4 }} height={320}>
	<span>After drawing:</span>
	{#each modes as { value, label } (value)}
		<button aria-pressed={mode === value} onclick={() => setMode(value)}>{label}</button>
	{/each}
	<span class="demo-readout">render() calls in the last second: {perSecond} (total {total})</span>
</DemoMap>
