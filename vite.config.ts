import { anchors } from '@mdsvex/plugin-anchors';
import { code_blocks } from '@mdsvex/plugin-code-blocks';
import { callouts } from '@mdsvex/plugin-callouts';
import { mdsvex } from 'mdsvex';
import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig, lazyPlugins, loadEnv } from 'vite-plus';

export default defineConfig(({ mode }) => ({
	// The style the code was written in. `svelte` turns on formatting of .svelte files.
	fmt: { useTabs: true, singleQuote: true, trailingComma: 'none', printWidth: 100, svelte: true },
	lint: {
		jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
		rules: { 'vite-plus/prefer-vite-plus-imports': 'error' },
		options: { typeAware: true, typeCheck: true }
	},
	plugins: lazyPlugins(() => [
		mdsvex({
			heading_ids: true,
			// GLSL is close enough to C for the highlighter
			highlight: { languages: { glsl: 'c' } },
			// absolute links in the chapters get the base path the site is served from
			links: { base: { import: 'resolve', from: '$app/paths' } },
			plugins: [callouts(), code_blocks(), anchors()]
		}),
		tailwindcss(),
		sveltekit({
			extensions: ['.svelte', '.svx'],
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter(),
			// GitHub Pages serves the site from /<repository name>; the deploy workflow sets this
			paths: { base: loadEnv(mode, '.', 'BASE_PATH').BASE_PATH as `/${string}` | undefined }
		})
	])
}));
