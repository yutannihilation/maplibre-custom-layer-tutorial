import type { CustomLayerInterface, Map } from 'maplibre-gl';

/**
 * Adds a custom layer, and takes it out again if its onAdd throws.
 *
 * MapLibre puts a layer into the style before it calls onAdd. A layer whose
 * setup failed, for instance because a shader did not compile, would otherwise
 * stay in the style and have render() called on every frame.
 */
export function addCustomLayer(map: Map, layer: CustomLayerInterface, before?: string): void {
	try {
		map.addLayer(layer, before);
	} catch (cause) {
		try {
			if (map.getLayer(layer.id)) map.removeLayer(layer.id);
		} catch {
			// The layer's onRemove may trip over what onAdd never created. MapLibre
			// has taken the layer out of the style before calling it, so the layer
			// is gone either way, and the error worth reporting is the first one.
		}
		throw cause;
	}
}
