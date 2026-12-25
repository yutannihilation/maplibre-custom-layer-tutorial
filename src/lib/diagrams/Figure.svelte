<script lang="ts" module>
	/** What a drawing gets from its figure: `url(#…)` references to arrowheads, and an id prefix. */
	export interface FigureParts {
		/** In the text colour. */
		ink: string;
		/** In the colour of your code. */
		yours: string;
		/** In MapLibre's colour. */
		ml: string;
		/** In the colour of the worker and the GPU. */
		alt: string;
		/** A prefix for ids of the drawing's own `<defs>`, unique to this figure. */
		id: string;
	}

	const legendLabels = {
		yours: 'your code',
		ml: 'MapLibre',
		alt: 'the GPU'
	};
	export type LegendKey = keyof typeof legendLabels;
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** What the drawing shows, for readers who cannot see it. */
		title: string;
		/**
		 * The size of the drawing in its own units. One unit is one CSS pixel. On a narrow screen the
		 * drawing is shown at this size and scrolls sideways, so that its text stays readable.
		 */
		width?: number;
		height: number;
		/** Which of the three colours to explain under the drawing, optionally with another label. */
		legend?: (LegendKey | [LegendKey, string])[];
		/** The contents of the `<svg>`. */
		drawing: Snippet<[FigureParts]>;
		/** The caption. */
		children: Snippet;
	}

	let { title, width = 720, height, legend = [], drawing, children }: Props = $props();

	const uid = $props.id();
	const parts: FigureParts = {
		ink: `url(#${uid}-ink)`,
		yours: `url(#${uid}-yours)`,
		ml: `url(#${uid}-ml)`,
		alt: `url(#${uid}-alt)`,
		id: uid
	};
	const heads = [
		['ink', 'ink'],
		['yours', 'yours-solid'],
		['ml', 'ml-solid'],
		['alt', 'alt-solid']
	];
</script>

<figure class="diagram not-prose">
	<div class="diagram-scroll">
		<svg
			class="dg"
			viewBox="0 0 {width} {height}"
			role="img"
			aria-labelledby="{uid}-title"
			style:--dg-width="{width}px"
		>
			<title id="{uid}-title">{title}</title>
			<defs>
				{#each heads as [name, style] (name)}
					<marker
						id="{uid}-{name}"
						viewBox="0 0 10 10"
						refX="8.5"
						refY="5"
						markerWidth="7"
						markerHeight="7"
						orient="auto-start-reverse"
					>
						<path d="M0 1 L9 5 L0 9 z" class={style} />
					</marker>
				{/each}
			</defs>
			{@render drawing(parts)}
		</svg>
	</div>
	{#if legend.length > 0}
		<p class="diagram-legend">
			{#each legend as entry (entry)}
				{@const [key, label] = typeof entry === 'string' ? [entry, legendLabels[entry]] : entry}
				<span><i style:--swatch="var(--dg-{key})"></i>{label}</span>
			{/each}
		</p>
	{/if}
	<figcaption>{@render children()}</figcaption>
</figure>
