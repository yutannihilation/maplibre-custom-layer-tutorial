<script lang="ts">
	import Figure from './Figure.svelte';

	const start = 150;
	const end = 700;
	const step = 13; // one animation frame
	const ticks = (from: number, to: number) => {
		const xs: number[] = [];
		for (let x = from; x <= to; x += step) xs.push(x);
		return xs;
	};
	// The computation takes the same time in both halves
	const work = { from: 254, to: 488 };
</script>

<Figure
	title="The main thread's animation frames while a long computation runs on the main thread, compared with the same computation in a worker"
	height={318}
	legend={[
		['yours', 'your code on the main thread'],
		['alt', 'your code in the worker'],
		['ml', 'animation frames']
	]}
>
	{#snippet drawing(a)}
		<!-- on the main thread -->
		<text x="20" y="24" class="strong">Computed on the main thread</text>
		<text x="20" y="66" class="small muted">main thread</text>
		<line x1={start} y1="72" x2={end} y2="72" class="guide" />
		{#each [...ticks(start, work.from - 8), ...ticks(work.to + 34, end)] as x (x)}
			<line x1={x} y1="52" x2={x} y2="72" class="ml-line" />
		{/each}
		<rect x={work.from} y="46" width={work.to - work.from} height="32" rx="4" class="yours" />
		<text x={(work.from + work.to) / 2} y="67" text-anchor="middle" class="mono">
			generatePoints()
		</text>
		<rect x={work.to + 4} y="46" width="22" height="32" rx="4" class="yours" />
		<text x={work.to + 15} y="38" text-anchor="middle" class="small">upload, in render</text>
		<line
			x1={work.from}
			y1="92"
			x2={work.to + 26}
			y2="92"
			class="line"
			marker-start={a.ink}
			marker-end={a.ink}
		/>
		<text x={(work.from + work.to) / 2 + 13} y="110" text-anchor="middle" class="small">
			no frames: the map cannot respond to a drag
		</text>

		<line x1="20" y1="134" x2="700" y2="134" class="guide" />

		<!-- in a worker -->
		<text x="20" y="162" class="strong">Computed in a worker</text>
		<text x="20" y="206" class="small muted">main thread</text>
		<line x1={start} y1="212" x2={end} y2="212" class="guide" />
		{#each [...ticks(start, work.to - 4), ...ticks(work.to + 34, end)] as x (x)}
			<line x1={x} y1="192" x2={x} y2="212" class="ml-line" />
		{/each}
		<rect x={work.to + 4} y="186" width="22" height="32" rx="4" class="yours" />

		<text x="20" y="272" class="small muted">worker</text>
		<line x1={start} y1="278" x2={end} y2="278" class="guide" />
		<rect x={work.from} y="252" width={work.to - work.from} height="32" rx="4" class="alt" />
		<text x={(work.from + work.to) / 2} y="273" text-anchor="middle" class="mono">
			generatePoints()
		</text>

		<line x1={work.from - 6} y1="216" x2={work.from - 6} y2="248" class="line" marker-end={a.ink} />
		<text x={work.from - 14} y="238" text-anchor="end" class="mono" style="font-size: 11px">
			postMessage
		</text>
		<line x1={work.to + 8} y1="250" x2={work.to + 8} y2="222" class="line" marker-end={a.ink} />
		<text x={work.to + 36} y="244" class="small">a Float32Array, transferred</text>

		<text x={work.to + 15} y="178" text-anchor="middle" class="small">upload, in render</text>
	{/snippet}
	Each blue stroke is a frame in which the map could react. The small red box is the frame that uploads
	the result in <code>render</code>: the only main-thread cost that the worker cannot take over.
</Figure>
