import type { Map } from 'maplibre-gl';

/**
 * Tells whether the map's container is inside the viewport, and asks the map
 * for a frame when it comes back, so that a render loop that stopped while the
 * map was out of sight starts again.
 *
 * requestAnimationFrame already pauses in a background tab. It does not pause
 * for a map that is merely scrolled away.
 */
export function watchOnScreen(map: Map): { readonly visible: boolean; stop(): void } {
	let visible = true;
	const observer = new IntersectionObserver((entries) => {
		// A batch can hold several changes; the last one is the current state
		visible = entries[entries.length - 1].isIntersecting;
		if (visible) map.triggerRepaint();
	});
	observer.observe(map.getContainer());
	return {
		get visible() {
			return visible;
		},
		stop: () => observer.disconnect()
	};
}
