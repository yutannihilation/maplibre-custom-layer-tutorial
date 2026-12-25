export interface Chapter {
	/** The folder name under `src/routes/tutorial/`. */
	slug: string;
	title: string;
	/** One line for the table of contents. */
	summary: string;
	/** The part of the tutorial the chapter belongs to. */
	part: 'Foundations' | 'Coordinates' | 'Going further';
}

/** Every chapter, in reading order. The sidebar, the home page and the previous/next links read this. */
export const chapters = [
	{
		slug: 'first-layer',
		title: 'Your first custom layer',
		summary: 'The four hooks of CustomLayerInterface, and a triangle on the map.',
		part: 'Foundations'
	},
	{
		slug: 'frame',
		title: 'Anatomy of a frame',
		summary: 'What MapLibre does between two calls of your render function.',
		part: 'Foundations'
	},
	{
		slug: 'webgl-context',
		title: 'The WebGL context you are handed',
		summary: 'One shared WebGL2 context, the state it arrives in, and why there is no WebGPU one.',
		part: 'Foundations'
	},
	{
		slug: 'repaint',
		title: 'Repainting, and not repainting',
		summary: 'How to ask for a frame, and how to stop asking so the battery lasts.',
		part: 'Foundations'
	},
	{
		slug: 'uniforms-and-time',
		title: 'Uniforms and time',
		summary: 'Getting the clock, the camera and your own parameters into a shader.',
		part: 'Foundations'
	},
	{
		slug: 'mercator',
		title: 'Mercator coordinates',
		summary: 'The unit square, meters, and keeping float32 precise at street level.',
		part: 'Coordinates'
	},
	{
		slug: 'globe',
		title: 'Globe projection',
		summary:
			'Letting MapLibre project for you with projectTile, and why geometry needs subdividing.',
		part: 'Coordinates'
	},
	{
		slug: 'custom-projection',
		title: 'Custom projections',
		summary: 'What a layer has to do on a map whose CRS was registered with addProjection.',
		part: 'Coordinates'
	},
	{
		slug: 'depth',
		title: 'The depth buffer',
		summary: 'What "2d" and "3d" rendering modes change, and how MapLibre itself uses depth.',
		part: 'Going further'
	},
	{
		slug: 'reading-other-layers',
		title: 'Reading other layers, and effects',
		summary: 'What a layer can see of the rest of the map, and two ways to post-process.',
		part: 'Going further'
	},
	{
		slug: 'workers',
		title: 'Workers',
		summary: 'Keeping heavy work off the main thread while the GL calls stay on it.',
		part: 'Going further'
	},
	{
		slug: 'beyond',
		title: 'Beyond render()',
		summary: 'WebGL style images, terrain hooks, context loss, and a checklist.',
		part: 'Going further'
	}
] as const satisfies readonly Chapter[];

export const parts = ['Foundations', 'Coordinates', 'Going further'] as const;

/** The MapLibre GL JS version every claim on this site was checked against. */
export const MAPLIBRE_VERSION = '6.22.0';
