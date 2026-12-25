<script lang="ts">
	import { resolve } from '$app/paths';
	import { chapters, parts, MAPLIBRE_VERSION } from '#lib/chapters.ts';

	// The questions this tutorial sets out to answer, and where each one is answered
	const questions = [
		{
			question: 'What is the WebGL context a layer is given, and why is there no WebGPU one?',
			slug: 'webgl-context'
		},
		{
			question: 'How do I make MapLibre redraw, and how do I avoid redrawing to save battery?',
			slug: 'repaint'
		},
		{ question: 'How do I pass variables such as time into a shader?', slug: 'uniforms-and-time' },
		{
			question: 'How do coordinates have to be transformed, on a flat map and on a globe?',
			slug: 'globe'
		},
		{ question: 'Do custom layers work with a custom projection?', slug: 'custom-projection' },
		{ question: 'How does the depth buffer behave, and what does "3d" change?', slug: 'depth' },
		{
			question: 'Can a layer read what other layers drew, and add effects to it?',
			slug: 'reading-other-layers'
		},
		{ question: 'How should a layer use a worker?', slug: 'workers' }
	] as const;
</script>

<svelte:head>
	<title>MapLibre custom layers, from the inside</title>
	<meta
		name="description"
		content="A step-by-step tutorial on MapLibre GL JS custom layers and the rendering system behind them, with live demos."
	/>
</svelte:head>

<div class="max-w-[46rem]">
	<p class="text-sm font-medium text-accent dark:text-sky-300">
		A tutorial in {chapters.length} chapters
	</p>
	<h1 class="mt-2 text-4xl font-extrabold tracking-tight">
		MapLibre custom layers, from the inside
	</h1>
	<p class="mt-5 text-lg leading-8 text-slate-700 dark:text-slate-300">
		A custom layer lets you draw anything a GPU can draw, right inside a MapLibre GL JS map. The
		interface is four functions. Using it well takes knowing what MapLibre is doing around those
		four functions: when it draws a frame, what state it leaves the WebGL context in, how it turns a
		longitude into a pixel, and what it has done to the depth buffer before you arrive.
	</p>
	<p class="mt-4 leading-7 text-slate-700 dark:text-slate-300">
		This tutorial explains those things one at a time. Every chapter has a live map, and the code
		printed under each map is the file that is running in it.
	</p>

	<div class="mt-8 flex flex-wrap gap-3">
		<a
			href={resolve('/tutorial/first-layer')}
			class="rounded-lg bg-accent px-5 py-2.5 font-semibold text-white hover:opacity-90"
		>
			Start with chapter 1
		</a>
	</div>

	<h2 class="mt-14 text-2xl font-bold tracking-tight">Questions it answers</h2>
	<ul
		class="mt-4 divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800"
	>
		{#each questions as { question, slug } (slug)}
			<li>
				<a
					href={resolve(`/tutorial/${slug}`)}
					class="flex items-baseline justify-between gap-4 py-3 hover:text-accent dark:hover:text-sky-300"
				>
					<span>{question}</span>
					<span class="shrink-0 text-sm text-slate-500">
						ch. {chapters.findIndex((chapter) => chapter.slug === slug) + 1} →
					</span>
				</a>
			</li>
		{/each}
	</ul>

	<h2 class="mt-14 text-2xl font-bold tracking-tight">Chapters</h2>
	{#each parts as part (part)}
		<h3 class="mt-7 text-xs font-semibold tracking-wide text-slate-500 uppercase">{part}</h3>
		<ol class="mt-2 space-y-2">
			{#each chapters as chapter, index (chapter.slug)}
				{#if chapter.part === part}
					<li>
						<a
							href={resolve(`/tutorial/${chapter.slug}`)}
							class="grid grid-cols-[2rem_1fr] rounded-lg border border-slate-200 px-4 py-3 hover:border-accent dark:border-slate-800"
						>
							<span class="text-slate-400 tabular-nums">{index + 1}</span>
							<span>
								<span class="font-semibold">{chapter.title}</span>
								<span class="mt-0.5 block text-sm text-slate-600 dark:text-slate-400">
									{chapter.summary}
								</span>
							</span>
						</a>
					</li>
				{/if}
			{/each}
		</ol>
	{/each}

	<h2 class="mt-14 text-2xl font-bold tracking-tight">Before you start</h2>
	<div class="mt-4 space-y-4 leading-7 text-slate-700 dark:text-slate-300">
		<p>
			You should be comfortable with JavaScript or TypeScript and have put a MapLibre map on a page
			before. You do not need to know WebGL well: the chapters explain each call they use, and the
			shaders are a few lines long. A WebGL tutorial open in another tab will help with the first
			two chapters.
		</p>
		<p>
			The chapters build on each other, and the first five are best read in order. After that,
			follow whichever question brought you here.
		</p>
		<p>
			The descriptions of MapLibre's behaviour were written from the source of
			<strong>MapLibre GL JS v{MAPLIBRE_VERSION}</strong>, and where the source left room for doubt,
			measured in a browser. Those places say so, and so do the few that are inferences. MapLibre's
			renderer is changing quickly, so if you are on a much later version, treat the details as a
			map of where to look rather than as a guarantee.
		</p>
	</div>
</div>
