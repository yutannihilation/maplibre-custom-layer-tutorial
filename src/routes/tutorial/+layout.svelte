<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { chapters } from '#lib/chapters.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const index = $derived(
		chapters.findIndex(
			(chapter) => chapter.slug === page.url.pathname.replace(/\/$/, '').split('/').at(-1)
		)
	);
	const chapter = $derived(chapters[index]);
	const previous = $derived(chapters[index - 1]);
	const next = $derived(chapters[index + 1]);
</script>

<svelte:head>
	{#if chapter}
		<title>{chapter.title} · MapLibre custom layers</title>
		<meta name="description" content={chapter.summary} />
	{/if}
</svelte:head>

<article class="prose prose-slate dark:prose-invert">
	{#if chapter}
		<p class="mb-2 text-sm font-medium text-accent dark:text-sky-300">
			Chapter {index + 1} · {chapter.part}
		</p>
	{/if}
	{@render children()}
</article>

<nav
	aria-label="Previous and next chapter"
	class="mt-14 grid max-w-[46rem] gap-3 border-t border-slate-200 pt-6 sm:grid-cols-2 dark:border-slate-800"
>
	{#if previous}
		<a
			href={resolve(`/tutorial/${previous.slug}`)}
			class="rounded-lg border border-slate-200 p-4 hover:border-accent dark:border-slate-800"
		>
			<span class="block text-xs text-slate-500">← Previous</span>
			<span class="font-medium">{previous.title}</span>
		</a>
	{:else}
		<span></span>
	{/if}
	{#if next}
		<a
			href={resolve(`/tutorial/${next.slug}`)}
			class="rounded-lg border border-slate-200 p-4 text-right hover:border-accent dark:border-slate-800"
		>
			<span class="block text-xs text-slate-500">Next →</span>
			<span class="font-medium">{next.title}</span>
		</a>
	{/if}
</nav>
