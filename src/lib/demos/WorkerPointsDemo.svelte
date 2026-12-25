<script lang="ts">
	import type { Map } from 'maplibre-gl';
	import { onDestroy } from 'svelte';
	import DemoMap from '#lib/components/DemoMap.svelte';
	import { addCustomLayer } from './add-custom-layer';
	import { generatePoints } from './points';
	import type { PointsRequest, PointsResponse } from './points.worker';
	import { createPointsLayer, type PointsLayer } from './worker-points';

	const counts = [250_000, 1_000_000, 4_000_000];

	let count = $state(1_000_000);
	let busy = $state(false);
	let result = $state('');
	let layer: PointsLayer | undefined;
	let worker: Worker | undefined;
	let requestId = 0;
	/** Ends the frame measurement that is running, if one is. */
	let stopWatching: (() => number) | undefined;

	/** Measures the longest gap between two animation frames until stopped. */
	function watchFrames() {
		let longest = 0;
		let last = performance.now();
		let running = true;
		const tick = (now: number) => {
			longest = Math.max(longest, now - last);
			last = now;
			if (running) requestAnimationFrame(tick);
		};
		requestAnimationFrame(tick);
		stopWatching = () => {
			running = false;
			stopWatching = undefined;
			return Math.max(longest, performance.now() - last);
		};
		return stopWatching;
	}

	function startWorker() {
		const created = new Worker(new URL('./points.worker.ts', import.meta.url), { type: 'module' });
		// A worker that fails never answers. Without these two handlers the demo
		// would wait for it forever.
		created.onerror = (event) =>
			fail(`the worker failed: ${event.message || 'its script could not be loaded'}`);
		created.onmessageerror = () => fail('the answer of the worker could not be read');
		return created;
	}

	function fail(message: string) {
		stopWatching?.();
		requestId += 1; // whatever was asked for is no longer expected
		// The worker may be dead, so the next request starts a new one
		worker?.terminate();
		worker = undefined;
		result = message;
		busy = false;
	}

	function report(where: string, duration: number, longestGap: number) {
		result = `${where}: computed in ${duration.toFixed(0)} ms · longest gap between frames ${longestGap.toFixed(0)} ms`;
		busy = false;
	}

	function inWorker() {
		if (busy) return;
		worker ??= startWorker();
		busy = true;
		const stop = watchFrames();
		const id = ++requestId;
		worker.onmessage = (event: MessageEvent<PointsResponse>) => {
			if (event.data.id !== id) return; // an answer to an older request
			layer?.setData(event.data.positions);
			// Stop measuring after the frame that uploads, as the other path does
			const duration = event.data.duration;
			requestAnimationFrame(() => requestAnimationFrame(() => report('worker', duration, stop())));
		};
		worker.postMessage({ id, count } satisfies PointsRequest);
	}

	function onMainThread() {
		if (busy) return;
		busy = true;
		const stop = watchFrames();
		// Wait one frame so that the measurement starts from a painted state
		requestAnimationFrame(() => {
			const start = performance.now();
			const positions = generatePoints(count);
			const duration = performance.now() - start;
			layer?.setData(positions);
			requestAnimationFrame(() =>
				requestAnimationFrame(() => report('main thread', duration, stop()))
			);
		});
	}

	function onready(map: Map) {
		layer = createPointsLayer();
		addCustomLayer(map, layer, 'countries-label');
		inWorker();
	}

	// The buttons work whether or not the map has loaded, so this does not
	// depend on onready having run. A measurement in progress would otherwise
	// go on asking for frames.
	onDestroy(() => {
		stopWatching?.();
		worker?.terminate();
	});
</script>

<DemoMap {onready} options={{ center: [20, 25], zoom: 1.3 }}>
	<label>
		points
		<select bind:value={count}>
			{#each counts as value (value)}
				<option {value}>{value.toLocaleString('en')}</option>
			{/each}
		</select>
	</label>
	<button onclick={inWorker} disabled={busy}>Generate in a worker</button>
	<button onclick={onMainThread} disabled={busy}>Generate on the main thread</button>
	<span class="demo-readout">{busy ? 'computing…' : result}</span>
</DemoMap>
