<script lang="ts">
	import Figure from './Figure.svelte';

	const state = [
		'the current program',
		'bound buffers and textures',
		'blending, depth, stencil',
		'viewport, framebuffer'
	];
</script>

<Figure
	title="MapLibre's layers and a custom layer both issue calls to the single WebGL 2 context of the map's canvas"
	height={214}
	legend={['yours', 'ml', ['alt', 'the browser and the GPU']]}
>
	{#snippet drawing(a)}
		<rect x="20" y="24" width="210" height="64" rx="6" class="ml" />
		<text x="125" y="51" text-anchor="middle" class="strong">MapLibre's layers</text>
		<text x="125" y="70" text-anchor="middle" class="small muted">
			background, fill, line, symbol…
		</text>

		<rect x="20" y="126" width="210" height="64" rx="6" class="yours" />
		<text x="125" y="153" text-anchor="middle" class="strong">your custom layer</text>
		<text x="125" y="172" text-anchor="middle" class="small muted">onAdd, prerender, render</text>

		<line x1="232" y1="56" x2="296" y2="84" class="ml-line" marker-end={a.ml} />
		<line x1="232" y1="158" x2="296" y2="130" class="yours-line" marker-end={a.yours} />
		<text x="264" y="112" text-anchor="middle" class="mono">gl.*</text>

		<rect x="300" y="14" width="240" height="186" rx="6" class="alt" />
		<text x="420" y="40" text-anchor="middle" class="strong">one WebGL 2 context</text>
		<text x="420" y="58" text-anchor="middle" class="small muted">
			one set of state, shared by all
		</text>
		{#each state as line, index (line)}
			<rect x="318" y={72 + index * 30} width="204" height="24" rx="4" class="box" />
			<text x="330" y={88 + index * 30} class="small">{line}</text>
		{/each}

		<line x1="542" y1="107" x2="596" y2="107" class="alt-line" marker-end={a.alt} />
		<text x="569" y="98" text-anchor="middle" class="small muted">draws</text>

		<rect x="600" y="62" width="100" height="90" rx="6" class="box" />
		<text x="650" y="102" text-anchor="middle" class="strong">one</text>
		<text x="650" y="120" text-anchor="middle" class="mono">&lt;canvas&gt;</text>
	{/snippet}
	The <code>gl</code> a layer receives is the context MapLibre draws everything else with. Whatever either
	side leaves in its state is what the other finds.
</Figure>
