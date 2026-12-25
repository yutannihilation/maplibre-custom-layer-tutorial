import { Map, setWorkerUrl, type MapOptions } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
// MapLibre GL JS v6 has to be told where a bundler put its worker file.
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';

/** MapLibre's own demo tiles: country polygons, enough to see where we are. */
export const DEMO_STYLE = 'https://demotiles.maplibre.org/style.json';

let workerConfigured = false;

/** Creates a map for a demo. Every demo on this site goes through here. */
export function createMap(container: HTMLElement, options: Partial<MapOptions> = {}): Map {
	if (!workerConfigured) {
		setWorkerUrl(workerUrl);
		workerConfigured = true;
	}
	return new Map({
		container,
		style: DEMO_STYLE,
		center: [10, 50],
		zoom: 3,
		attributionControl: { compact: true },
		...options
	});
}
