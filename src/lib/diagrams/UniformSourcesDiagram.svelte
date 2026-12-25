<script lang="ts">
	import Figure from './Figure.svelte';

	// One row per source of a value in ripples.ts
	const rows: {
		source: string;
		code: string;
		kind: 'ml' | 'yours' | 'box';
		work: string[];
		uniforms: string;
	}[] = [
		{
			source: 'MapLibre',
			code: 'args.defaultProjectionData',
			kind: 'ml',
			work: ['copy mainMatrix', 'into a Float32Array'],
			uniforms: 'u_matrix'
		},
		{
			source: 'the map',
			code: 'map.getZoom()',
			kind: 'ml',
			work: ['radius = 60 / (512 × 2^zoom),', 'in the fixed-on-screen mode'],
			uniforms: 'u_radius'
		},
		{
			source: 'the clock',
			code: 'performance.now()',
			kind: 'box',
			work: ['phase += elapsed × speed,', 'wrapped to 0..1'],
			uniforms: 'u_phase'
		},
		{
			source: 'your setters',
			code: 'setParams({ rings, color })',
			kind: 'yours',
			work: ['read the stored', 'parameters'],
			uniforms: 'u_rings, u_color'
		}
	];
	const rowY = (index: number) => 48 + index * 64;
</script>

<Figure
	title="Where the values of the ripple layer's uniforms come from, and how they reach the shader through render"
	height={312}
	legend={['yours', 'ml', ['alt', 'the shader, on the GPU']]}
>
	{#snippet drawing(a)}
		<!-- render() spans all rows -->
		<rect x="262" y="14" width="204" height="284" rx="6" class="yours" />
		<text x="364" y="35" text-anchor="middle" class="mono strong">render(gl, args)</text>

		<rect x="528" y="14" width="172" height="284" rx="6" class="alt" />
		<text x="614" y="30" text-anchor="middle" class="strong">uniforms</text>
		<text x="614" y="46" text-anchor="middle" class="small muted">
			set with <tspan class="mono" style="font-size: 11px">gl.uniform*</tspan>
		</text>

		{#each rows as row, index (row.source)}
			{@const y = rowY(index)}
			<rect x="20" {y} width="200" height="50" rx="6" class={row.kind} />
			<text x="32" y={y + 21} class="strong">{row.source}</text>
			<text x="32" y={y + 39} class="mono" style="font-size: 11px">{row.code}</text>

			<line x1="222" y1={y + 25} x2="258" y2={y + 25} class="line" marker-end={a.ink} />

			{#each row.work as line, n (n)}
				<text x="364" y={y + 21 + n * 17} text-anchor="middle" class="small">{line}</text>
			{/each}

			<line x1="468" y1={y + 25} x2="524" y2={y + 25} class="line" marker-end={a.ink} />

			<rect x="542" y={y + 10} width="144" height="30" rx="4" class="box" />
			<text x="614" y={y + 30} text-anchor="middle" class="mono">{row.uniforms}</text>
		{/each}
	{/snippet}
	Four kinds of source, one meeting point. Nothing on the left talks to WebGL: every value is turned into
	a uniform inside <code>render</code>, once per frame.
</Figure>
