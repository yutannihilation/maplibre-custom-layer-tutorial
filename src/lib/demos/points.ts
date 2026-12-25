/**
 * Pure number crunching, with no DOM and no WebGL in it. That is what makes
 * it movable: the same function runs in a worker or on the main thread.
 */

const cities: [number, number][] = [
	[139.69, 35.69], // Tokyo
	[-74.01, 40.71], // New York
	[-0.13, 51.51], // London
	[28.98, 41.01], // Istanbul
	[77.21, 28.61], // Delhi
	[116.4, 39.9], // Beijing
	[-46.63, -23.55], // São Paulo
	[31.24, 30.04], // Cairo
	[106.85, -6.21], // Jakarta
	[-99.13, 19.43], // Mexico City
	[3.38, 6.52], // Lagos
	[151.21, -33.87] // Sydney
];

/** A small seeded random number generator, so every run gives the same picture. */
function mulberry32(seed: number): () => number {
	return () => {
		seed = (seed + 0x6d2b79f5) | 0;
		let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/**
 * Lets `count` particles drift away from a dozen cities in a random walk, and
 * returns where they end up as mercator coordinates [x0, y0, x1, y1, …].
 * The walk is deliberately heavy: a million particles take a noticeable
 * fraction of a second.
 */
export function generatePoints(count: number): Float32Array<ArrayBuffer> {
	const STEPS = 12;
	const random = mulberry32(42);
	const positions = new Float32Array(count * 2);
	for (let i = 0; i < count; i++) {
		let [lng, lat] = cities[Math.floor(random() * cities.length)];
		const stride = 0.15 + 1.6 * random() ** 3; // degrees per step
		for (let step = 0; step < STEPS; step++) {
			// Box–Muller: two uniform random numbers make a normally distributed step
			const length = stride * Math.sqrt(-2 * Math.log(1 - random()));
			const angle = 2 * Math.PI * random();
			lng += length * Math.cos(angle);
			lat += length * Math.sin(angle);
		}
		lat = Math.max(-85, Math.min(85, lat));
		// The same formula as MercatorCoordinate.fromLngLat, which a worker
		// could also import; it is spelled out to keep this file free of imports
		positions[i * 2] = (180 + lng) / 360;
		positions[i * 2 + 1] =
			(180 - (180 / Math.PI) * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360))) / 360;
	}
	return positions;
}
