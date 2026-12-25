<script lang="ts">
	import Figure from './Figure.svelte';

	const steps: { lines: string[]; kind: 'ml' | 'yours'; mono?: boolean; cache: string }[] = [
		{ lines: ['MapLibre draws', 'the layer below'], kind: 'ml', cache: 'right' },
		{ lines: ['MapLibre sets', 'the entry state'], kind: 'ml', cache: 'right' },
		{ lines: ['render(gl, args)'], kind: 'yours', mono: true, cache: 'stale' },
		{ lines: ['setDirty()'], kind: 'ml', mono: true, cache: 'empty' },
		{ lines: ['MapLibre draws', 'the layer above'], kind: 'ml', cache: 'right' }
	];
	const x = (index: number) => 20 + index * 138;
</script>

<Figure
	title="What MapLibre does around a call to render, and what its cache of the WebGL state is worth at each step"
	height={196}
	legend={['yours', 'ml']}
>
	{#snippet drawing(a)}
		{#each steps as step, index (index)}
			<rect x={x(index)} y="20" width="128" height="52" rx="6" class={step.kind} />
			{#each step.lines as line, row (row)}
				<text
					x={x(index) + 64}
					y={(step.lines.length === 1 ? 51 : 42) + row * 17}
					text-anchor="middle"
					class={[step.mono && 'mono', step.kind === 'yours' && 'strong']}
				>
					{line}
				</text>
			{/each}
			{#if index > 0}
				<line x1={x(index) - 9} y1="46" x2={x(index) - 1} y2="46" class="line" marker-end={a.ink} />
			{/if}
		{/each}

		<!-- what the cache is worth -->
		<text x="20" y="104" class="small muted">MapLibre's cache of the GL state is…</text>
		{#each steps as step, index (index)}
			{#if step.cache === 'right'}
				<rect x={x(index)} y="114" width="128" height="14" rx="3" class="ml-solid" />
				<text x={x(index) + 64} y="146" text-anchor="middle" class="small">correct</text>
			{:else if step.cache === 'stale'}
				<rect x={x(index)} y="114" width="128" height="14" rx="3" class="yours dashed" />
				<text x={x(index) + 64} y="146" text-anchor="middle" class="small">possibly wrong:</text>
				<text x={x(index) + 64} y="161" text-anchor="middle" class="small muted">
					you may change
				</text>
				<text x={x(index) + 64} y="175" text-anchor="middle" class="small muted">anything</text>
			{:else}
				<rect x={x(index)} y="114" width="128" height="14" rx="3" class="box dashed" />
				<text x={x(index) + 64} y="146" text-anchor="middle" class="small">thrown away:</text>
				<text x={x(index) + 64} y="161" text-anchor="middle" class="small muted">
					every value is
				</text>
				<text x={x(index) + 64} y="175" text-anchor="middle" class="small muted">
					set again when needed
				</text>
			{/if}
		{/each}
	{/snippet}
	The bracket around every <code>render</code> call. MapLibre prepares a few things, lets the layer do
	what it likes, and then forgets everything it believed about the context.
</Figure>
