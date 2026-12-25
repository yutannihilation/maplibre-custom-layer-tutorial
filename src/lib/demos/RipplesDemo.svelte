<script lang="ts">
	import type { Map } from 'maplibre-gl';
	import DemoMap from '#lib/components/DemoMap.svelte';
	import { addCustomLayer } from './add-custom-layer';
	import { createRippleLayer, type RippleLayer, type RippleParams } from './ripples';

	let speed = $state(0.5);
	let rings = $state(3);
	let color = $state('#d9265c');
	let sizing = $state<RippleParams['sizing']>('ground');
	let layer: RippleLayer | undefined;

	const toRgb = (hex: string): [number, number, number] => [
		parseInt(hex.slice(1, 3), 16) / 255,
		parseInt(hex.slice(3, 5), 16) / 255,
		parseInt(hex.slice(5, 7), 16) / 255
	];

	function onready(map: Map) {
		layer = createRippleLayer({ speed, rings, color: toRgb(color), sizing });
		addCustomLayer(map, layer);
	}
</script>

<DemoMap {onready} options={{ center: [128, 35], zoom: 3.6 }}>
	<label>
		speed
		<input
			type="range"
			min="0"
			max="2"
			step="0.1"
			bind:value={speed}
			oninput={() => layer?.setParams({ speed })}
		/>
		<span class="demo-readout">{speed === 0 ? 'paused' : `${speed.toFixed(1)} /s`}</span>
	</label>
	<label>
		rings
		<input
			type="range"
			min="1"
			max="8"
			step="1"
			bind:value={rings}
			oninput={() => layer?.setParams({ rings })}
		/>
	</label>
	<label>
		colour
		<input
			type="color"
			bind:value={color}
			oninput={() => layer?.setParams({ color: toRgb(color) })}
		/>
	</label>
	<label>
		radius
		<select bind:value={sizing} onchange={() => layer?.setParams({ sizing })}>
			<option value="ground">fixed on the ground</option>
			<option value="screen">fixed on screen (60 px)</option>
		</select>
	</label>
</DemoMap>
