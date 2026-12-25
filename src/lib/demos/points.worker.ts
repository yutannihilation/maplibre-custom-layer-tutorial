/// <reference lib="webworker" />
import { generatePoints } from './points';

export interface PointsRequest {
	id: number;
	count: number;
}

export interface PointsResponse {
	id: number;
	positions: Float32Array<ArrayBuffer>;
	/** How long the computation took inside the worker, in milliseconds. */
	duration: number;
}

self.onmessage = (event: MessageEvent<PointsRequest>) => {
	const start = performance.now();
	const positions = generatePoints(event.data.count);
	const response: PointsResponse = {
		id: event.data.id,
		positions,
		duration: performance.now() - start
	};
	// The second argument transfers the buffer instead of copying it: the
	// 32 MB of a four-million-point result change hands in no time, and this
	// side can no longer touch them.
	self.postMessage(response, [positions.buffer]);
};
