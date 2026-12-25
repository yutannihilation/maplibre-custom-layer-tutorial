<script lang="ts">
	import Figure from './Figure.svelte';

	// In the order of Map._contextLost and Map._contextRestored in 6.22.0
	const steps: {
		top: string[];
		mono?: boolean;
		yours?: string[];
		bad?: boolean;
		note?: string[];
	}[] = [
		{
			top: ['context lost:', 'MapLibre destroys', 'its style'],
			yours: ['onRemove(map, gl)'],
			note: ['on a dead context:', 'gl calls do nothing']
		},
		{ top: ['webglcontextlost'], mono: true },
		{ top: ['context back:', 'style rebuild starts,', 'without custom layers'] },
		{
			top: ['webglcontextrestored'],
			mono: true,
			yours: ['addLayer() here'],
			bad: true,
			note: ['throws: "Style is not', 'done loading."']
		},
		{
			top: ['style.load'],
			mono: true,
			yours: ['map.addLayer(…)'],
			note: ['a fresh layer: every', 'old GPU handle is dead']
		}
	];
	const x = (index: number) => 14 + index * 140;
</script>

<Figure
	title="The sequence of events when a WebGL context is lost and restored, and where a custom layer has to be added again"
	height={206}
	legend={['yours', 'ml']}
>
	{#snippet drawing(a)}
		{#each steps as step, index (index)}
			<rect x={x(index)} y="14" width="132" height="56" rx="6" class="ml" />
			{#each step.top as line, row (row)}
				<text
					x={x(index) + 66}
					y={46 - (step.top.length - 1) * 7.5 + row * 15}
					text-anchor="middle"
					class={step.mono ? 'mono' : 'small'}
					style={step.mono ? 'font-size: 10px' : ''}
				>
					{line}
				</text>
			{/each}
			{#if index > 0}
				<line x1={x(index) - 7} y1="42" x2={x(index) - 1} y2="42" class="line" marker-end={a.ink} />
			{/if}

			{#if step.yours}
				<line
					x1={x(index) + 66}
					y1="72"
					x2={x(index) + 66}
					y2="98"
					class="line"
					marker-end={a.ink}
				/>
				<rect
					x={x(index)}
					y="102"
					width="132"
					height="34"
					rx="6"
					class={['yours', step.bad && 'dashed']}
				/>
				<text
					x={x(index) + 66}
					y="124"
					text-anchor="middle"
					class={['mono', !step.bad && 'strong']}
					style="font-size: 11.5px"
					text-decoration={step.bad ? 'line-through' : undefined}
				>
					{step.yours[0]}
				</text>
				{#each step.note ?? [] as line, row (row)}
					<text x={x(index) + 66} y={156 + row * 15} text-anchor="middle" class="small muted">
						{line}
					</text>
				{/each}
			{/if}
		{/each}

		<line x1="14" y1="192" x2="706" y2="192" class="guide" marker-end={a.ink} />
	{/snippet}
	Losing and regaining the WebGL context. The layer is removed for you but not restored for you, and it
	can only be added again once the rebuilt style has loaded.
</Figure>
