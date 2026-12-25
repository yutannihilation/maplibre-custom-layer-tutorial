<script lang="ts">
	// The order of work in one frame, as Map._render and Painter.render do it in MapLibre GL JS 6.22.0.
	const steps: { title: string; detail: string; yours?: string; pass?: boolean }[] = [
		{
			title: 'A frame is requested',
			detail:
				'The camera moved, a tile arrived, a style property changed, or somebody called map.triggerRepaint(). All of them end in one requestAnimationFrame callback.'
		},
		{
			title: 'Map._render prepares',
			detail:
				'Marks every cached WebGL state value as unknown, applies style changes, decides which tiles are needed, places labels.'
		},
		{
			title: 'Offscreen pass',
			detail:
				'Every layer that needs a texture of its own draws into it, bottom layer first: heatmap and hillshade, for example.',
			yours: 'prerender(gl, args)',
			pass: true
		},
		{
			title: 'The canvas is bound and cleared',
			detail: 'Colour to transparent, depth to 1, stencil to 0. Nothing of the last frame survives.'
		},
		{
			title: 'Opaque pass',
			detail:
				'Top layer first, going down. Only fully opaque fills and backgrounds draw here, writing depth so that what is underneath them can be skipped later.',
			pass: true
		},
		{
			title: 'Translucent pass',
			detail: 'Bottom layer first, going up. Everything else is drawn and blended here.',
			yours: 'render(gl, args)',
			pass: true
		},
		{
			title: 'The frame ends',
			detail:
				"WebGL state goes back to defaults, the map fires 'render', and then either schedules another frame or fires 'idle'."
		}
	];
</script>

<figure class="diagram not-prose">
	<ol class="space-y-2">
		{#each steps as step, index (step.title)}
			<li
				class={[
					'grid gap-x-4 gap-y-1 rounded-lg border px-4 py-3 text-sm sm:grid-cols-[11rem_1fr]',
					step.pass
						? 'border-sky-300 bg-sky-50 dark:border-sky-800 dark:bg-sky-950/40'
						: 'border-slate-200 dark:border-slate-800'
				]}
			>
				<span class="font-semibold">
					<span class="mr-1 text-slate-400 tabular-nums">{index + 1}</span>
					{step.title}
				</span>
				<span>
					{step.detail}
					{#if step.yours}
						<span
							class="mt-1.5 block w-fit rounded bg-rose-600 px-2 py-0.5 font-mono text-xs font-medium text-white"
						>
							your {step.yours} runs here
						</span>
					{/if}
				</span>
			</li>
		{/each}
	</ol>
	<figcaption>
		One frame. The three highlighted steps are the render passes; every layer of the style is
		visited in each of them.
	</figcaption>
</figure>
