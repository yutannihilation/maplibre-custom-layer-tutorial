<script lang="ts">
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import { afterNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { chapters, parts, MAPLIBRE_VERSION } from '#lib/chapters.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// The chapter list of narrow screens: following a link in it closes it
	let menuOpen = $state(false);
	afterNavigate(() => {
		menuOpen = false;
	});

	const current = $derived(page.url.pathname.replace(/\/$/, '').split('/').at(-1));
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{#snippet navigation()}
	<nav aria-label="Chapters" class="text-sm">
		{#each parts as part (part)}
			<p
				class="mt-5 mb-1.5 text-xs font-semibold tracking-wide text-slate-500 uppercase first:mt-0"
			>
				{part}
			</p>
			<ol class="space-y-0.5">
				{#each chapters as chapter, index (chapter.slug)}
					{#if chapter.part === part}
						<li>
							<a
								href={resolve(`/tutorial/${chapter.slug}`)}
								aria-current={current === chapter.slug ? 'page' : undefined}
								class="flex gap-2 rounded-md px-2 py-1.5 text-slate-700 hover:bg-slate-100 aria-[current=page]:bg-accent-soft aria-[current=page]:font-semibold aria-[current=page]:text-accent dark:text-slate-300 dark:hover:bg-slate-800 dark:aria-[current=page]:bg-slate-800 dark:aria-[current=page]:text-sky-300"
							>
								<span class="w-5 shrink-0 text-right text-slate-400 tabular-nums">{index + 1}</span>
								<span>{chapter.title}</span>
							</a>
						</li>
					{/if}
				{/each}
			</ol>
		{/each}
	</nav>
{/snippet}

<div class="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
	<header
		class="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90"
	>
		<div class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
			<a href={resolve('/')} class="font-semibold tracking-tight">
				MapLibre custom layers <span class="font-normal text-slate-500">from the inside</span>
			</a>
			<span class="hidden text-xs text-slate-500 sm:inline">
				checked against MapLibre GL JS v{MAPLIBRE_VERSION}
			</span>
		</div>
	</header>

	<div class="mx-auto max-w-6xl px-4 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-10">
		<aside class="hidden lg:block">
			<div class="sticky top-16 max-h-[calc(100vh-4rem)] overflow-y-auto py-8">
				{@render navigation()}
			</div>
		</aside>

		<details
			bind:open={menuOpen}
			class="my-4 rounded-lg border border-slate-200 lg:hidden dark:border-slate-800"
		>
			<summary class="cursor-pointer px-3 py-2 text-sm font-medium">Chapters</summary>
			<div class="px-3 pb-3">
				{@render navigation()}
			</div>
		</details>

		<main class="min-w-0 py-8 lg:py-10">
			{@render children()}
		</main>
	</div>
</div>
