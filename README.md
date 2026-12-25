# MapLibre custom layers, from the inside

A documentation site that explains how MapLibre GL JS custom layers work, and how the rendering system behind them works: a twelve-chapter tutorial in which every chapter has a live map and shows the source of the layer running in it.

The descriptions of MapLibre's behaviour were written from the source of **MapLibre GL JS v6.22.0**, and measured in a browser where the text says so.

## Running it

The project uses [Bun](https://bun.sh) as its package manager and [Vite+](https://viteplus.dev) (`vp`) as its toolchain: the development server, the build, the formatter and the linter.

```bash
bun install
```

```bash
bun run dev
```

| Command           | What it does                                                                                                                     |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `bun run dev`     | Starts the development server.                                                                                                   |
| `bun run check`   | Type-checks the project with `svelte-check` (strict TypeScript).                                                                 |
| `bun run lint`    | Runs `vp check`: formatting (code, JSON, Markdown, CSS), lint rules for `.ts` and `.svelte` files, and the types of `.ts` files. |
| `bun run format`  | Formats the code with `vp fmt`.                                                                                                  |
| `bun run build`   | Builds the static site into `build/`.                                                                                            |
| `bun run preview` | Serves the built site locally.                                                                                                   |

The two checks overlap only in part, so run both. `bun run lint` does not type-check `.svelte` components, in their script or their markup: `bun run check` does that. Neither of them reads the `.svx` chapters. A chapter is compiled when the site is built or the chapter is opened in the development server, which catches syntax errors, broken imports and errors while prerendering. Nothing type-checks the script of a chapter.

The site is fully static (SvelteKit with `adapter-static`), so the contents of `build/` can be put on any static host. The demos load MapLibre's public demo tiles from `demotiles.maplibre.org` at runtime.

## Deployment

Every push to `main` builds the site and publishes it to <https://yutannihilation.github.io/maplibre-custom-layer-tutorial/>, through `.github/workflows/deploy.yml`. The workflow can also be started by hand from the Actions tab. It audits the dependencies and runs `bun run lint` and `bun run check` before the build, and publishes nothing if one of them fails.

GitHub Pages serves the site from a folder named after the repository. The workflow passes that folder to the build as `BASE_PATH`; without it, the site is built for the root of a domain. To build it locally as it is deployed, and look at the result under that folder:

```bash
BASE_PATH=/maplibre-custom-layer-tutorial bun run build
```

```bash
BASE_PATH=/maplibre-custom-layer-tutorial bun run preview
```

## Where things are

| Path                                      | Contents                                                                                                                      |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `src/routes/tutorial/<chapter>/+page.svx` | The chapters, in Markdown with Svelte components ([mdsvex](https://mdsvex.com/)).                                             |
| `src/lib/chapters.ts`                     | The list of chapters, in reading order. The sidebar, the home page and the previous/next links are generated from it.         |
| `src/lib/demos/*.ts`                      | The custom layers. Each chapter prints these files with a `src=` code fence, so the code a reader sees is the code that runs. |
| `src/lib/demos/*Demo.svelte`              | The map and the controls around each layer.                                                                                   |
| `src/lib/demos/map.ts`                    | The one place that creates maps, including the worker URL that MapLibre v6 needs from a bundler.                              |
| `src/lib/components/`                     | The shared map frame and the two diagrams.                                                                                    |

## Adding a chapter

1. Add an entry to `src/lib/chapters.ts`.
2. Create `src/routes/tutorial/<slug>/+page.svx`.
3. Put the layer in `src/lib/demos/`, wrap it in a `*Demo.svelte` component, and show its source with a fence such as ` ```ts src=../../../lib/demos/my-layer.ts `.

In `.svx` files, curly braces outside code are Svelte expressions. Keep braces inside backticks or code fences.

## Dependencies

`bunfig.toml` sets a seven-day minimum release age, so `bun install` never picks up a version published in the last week. `maplibre-gl` is pinned to an exact version on purpose: the text describes that version's internals, and should be re-checked when the pin moves.
