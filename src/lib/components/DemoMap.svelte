<script lang="ts">
	import type { Map, MapOptions } from 'maplibre-gl';
	import { untrack, type Snippet } from 'svelte';
	import { createMap } from '#lib/demos/map.ts';

	interface Props {
		/**
		 * Options for the map, on top of the defaults of `createMap`. A function is called in the
		 * browser right before the map is created, for options that need setting up first.
		 */
		options?: Partial<MapOptions> | (() => Partial<MapOptions>);
		/** Called once the style has loaded. May return a function that undoes what it did. */
		onready: (map: Map) => void | (() => void);
		/** The controls of the demo, shown under the map. */
		children?: Snippet;
		/** The map's height in CSS pixels. */
		height?: number;
	}

	let { options = {}, onready, children, height = 380 }: Props = $props();

	/** Why there is no map at all. */
	let error = $state<string>();
	/** What went wrong with a map that is on the page. */
	let notice = $state<string>();

	const describe = (cause: unknown) => (cause instanceof Error ? cause.message : String(cause));

	function attachMap(container: HTMLElement) {
		// The map is created once: later changes go through the demo's own controls.
		return untrack(() => {
			let map: Map;
			let cleanup: void | (() => void);
			try {
				map = createMap(container, typeof options === 'function' ? options() : options);
			} catch (cause) {
				error = describe(cause);
				return;
			}

			let loaded = false;
			map.on('error', (event) => {
				// A listener for 'error' stops MapLibre from logging the error itself
				console.error(event.error);
				// Before 'load', an error is the likely reason that 'load' never comes
				// (a style that cannot be fetched, for one). Later errors are logged only.
				if (!loaded) notice = `The map has not loaded: ${describe(event.error)}`;
			});
			map.once('load', () => {
				loaded = true;
				notice = undefined;
				try {
					cleanup = onready(map);
				} catch (cause) {
					console.error(cause);
					notice = `The demo could not start: ${describe(cause)}`;
				}
			});

			return () => {
				// Every step runs even if the one before it throws: whatever a demo's
				// cleanup or a layer's onRemove does, the map and its WebGL context
				// are released.
				const attempt = (step: () => void) => {
					try {
						step();
					} catch (cause) {
						console.error(cause);
					}
				};
				attempt(() => cleanup?.());
				// map.remove() drops custom layers without calling onRemove, so
				// layers that hold timers or observers are removed by hand first
				for (const id of map.getLayersOrder()) {
					attempt(() => {
						if (map.getLayer(id)?.type === 'custom') map.removeLayer(id);
					});
				}
				attempt(() => map.remove());
			};
		});
	}
</script>

<figure class="demo not-prose">
	{#if error}
		<p class="demo-error" style:height="{height}px">
			The map could not start: {error}
		</p>
	{:else}
		<div class="demo-map" style:height="{height}px" {@attach attachMap}></div>
		{#if notice}
			<p class="demo-notice" role="alert">{notice}</p>
		{/if}
	{/if}
	{#if children}
		<figcaption class="demo-controls">
			{@render children()}
		</figcaption>
	{/if}
</figure>
