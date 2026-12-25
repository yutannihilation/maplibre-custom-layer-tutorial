<script lang="ts">
	import type { Map } from 'maplibre-gl';
	import DemoMap from '#lib/components/DemoMap.svelte';
	import { addCustomLayer } from './add-custom-layer';
	import { createProbeLayer, type StateSnapshot } from './state-probe';

	type Placement = 'top' | 'bottom';

	let renderingMode = $state<'2d' | '3d'>('2d');
	let placement = $state<Placement>('top');
	let snapshots = $state.raw<{ prerender?: StateSnapshot; render?: StateSnapshot }>({});
	let map: Map | undefined;

	const rows = $derived(Object.keys(snapshots.render ?? snapshots.prerender ?? {}));

	function probe() {
		if (!map) return;
		if (map.getLayer('state-probe')) map.removeLayer('state-probe');
		snapshots = {};
		addCustomLayer(
			map,
			createProbeLayer(renderingMode, (hook, state) => {
				snapshots = { ...snapshots, [hook]: state };
			}),
			placement === 'bottom' ? 'coastline' : undefined
		);
	}

	function onready(readyMap: Map) {
		map = readyMap;
		probe();
	}

	function setMode(mode: '2d' | '3d') {
		renderingMode = mode;
		probe();
	}

	function setPlacement(value: Placement) {
		placement = value;
		probe();
	}
</script>

<DemoMap {onready} height={200}>
	<span>renderingMode</span>
	<button aria-pressed={renderingMode === '2d'} onclick={() => setMode('2d')}>"2d"</button>
	<button aria-pressed={renderingMode === '3d'} onclick={() => setMode('3d')}>"3d"</button>
	<span>layer position</span>
	<button aria-pressed={placement === 'top'} onclick={() => setPlacement('top')}>top</button>
	<button aria-pressed={placement === 'bottom'} onclick={() => setPlacement('bottom')}>
		bottom
	</button>
	<table class="demo-table">
		<thead>
			<tr><th>state on entry</th><th>prerender()</th><th>render()</th></tr>
		</thead>
		<tbody>
			{#each rows as row (row)}
				<tr>
					<td>{row}</td>
					<td>{snapshots.prerender?.[row] ?? '…'}</td>
					<td>{snapshots.render?.[row] ?? '…'}</td>
				</tr>
			{/each}
		</tbody>
	</table>
</DemoMap>
