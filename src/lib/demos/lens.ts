import type { CustomLayerInterface, Map } from 'maplibre-gl';
import { createProgram } from './gl';

export const effects = ['grayscale', 'invert', 'pixelate', 'edges'] as const;
export type Effect = (typeof effects)[number];

export interface LensLayer extends CustomLayerInterface {
	setEffect(effect: Effect): void;
	/** Moves the lens. The point is in CSS pixels from the top-left of the map. */
	setCenter(point: { x: number; y: number }): void;
}

// One triangle that covers the whole screen, built from gl_VertexID alone
const vertexSource = `#version 300 es
void main() {
	vec2 corner = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
	gl_Position = vec4(corner, 0.0, 1.0);
}`;

const fragmentSource = `#version 300 es
precision highp float;
uniform sampler2D u_below; // what was on the canvas when render() was called
uniform vec2 u_center;     // in drawing buffer pixels, origin at the bottom-left
uniform float u_radius;
uniform int u_effect;
out vec4 fragColor;

vec3 below(vec2 pixel) {
	// texelFetch is undefined outside the texture, so stay inside it
	ivec2 last = textureSize(u_below, 0) - 1;
	return texelFetch(u_below, clamp(ivec2(pixel), ivec2(0), last), 0).rgb;
}

float luminance(vec3 color) {
	return dot(color, vec3(0.2126, 0.7152, 0.0722));
}

void main() {
	vec2 pixel = gl_FragCoord.xy;
	float distance = length(pixel - u_center);
	if (distance > u_radius) discard; // outside the lens the map stays as it is

	vec3 color = below(pixel);
	if (u_effect == 0) {
		color = vec3(luminance(color));
	} else if (u_effect == 1) {
		color = 1.0 - color;
	} else if (u_effect == 2) {
		color = below(floor(pixel / 12.0) * 12.0 + 6.0);
	} else {
		// an edge is where brightness changes between neighbouring pixels
		float dx = luminance(below(pixel + vec2(1.0, 0.0))) - luminance(below(pixel - vec2(1.0, 0.0)));
		float dy = luminance(below(pixel + vec2(0.0, 1.0))) - luminance(below(pixel - vec2(0.0, 1.0)));
		color = vec3(1.0 - clamp(length(vec2(dx, dy)) * 6.0, 0.0, 1.0));
	}
	// a dark rim, so the lens reads as an object
	color *= smoothstep(u_radius, u_radius - 3.0, distance);
	fragColor = vec4(color, 1.0);
}`;

/**
 * A lens that shows the layers below it through an effect. It reads them by
 * copying the canvas into a texture at the moment its render() runs.
 */
export function createLensLayer(): LensLayer {
	let map: Map;
	let program: WebGLProgram;
	let copy: WebGLTexture;
	let copySize = [0, 0];
	let effect: Effect = 'grayscale';
	let center: { x: number; y: number } | undefined;

	return {
		id: 'lens',
		type: 'custom',

		setEffect(next) {
			effect = next;
			map?.triggerRepaint();
		},

		setCenter(point) {
			center = point;
			map?.triggerRepaint();
		},

		onAdd(addedMap, gl) {
			map = addedMap;
			program = createProgram(gl, vertexSource, fragmentSource);
			copy = gl.createTexture();
		},

		render(gl) {
			const [width, height] = [gl.drawingBufferWidth, gl.drawingBufferHeight];
			const canvas = map.getCanvas();
			const pixelRatio = width / canvas.clientWidth;
			const lens = center ?? { x: canvas.clientWidth / 2, y: canvas.clientHeight / 2 };

			// 1. Copy the canvas as it is right now: the layers below this one
			gl.activeTexture(gl.TEXTURE0);
			gl.bindTexture(gl.TEXTURE_2D, copy);
			if (copySize[0] !== width || copySize[1] !== height) {
				// (re)allocate when the map is resized
				gl.texImage2D(
					gl.TEXTURE_2D,
					0,
					gl.RGBA8,
					width,
					height,
					0,
					gl.RGBA,
					gl.UNSIGNED_BYTE,
					null
				);
				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
				copySize = [width, height];
			}
			// Reads from the framebuffer that is bound, which in render() is the canvas
			gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, width, height);

			// 2. Draw the copy back through the effect
			gl.useProgram(program);
			gl.uniform1i(gl.getUniformLocation(program, 'u_below'), 0);
			gl.uniform2f(
				gl.getUniformLocation(program, 'u_center'),
				lens.x * pixelRatio,
				height - lens.y * pixelRatio // the framebuffer's y axis points up
			);
			gl.uniform1f(gl.getUniformLocation(program, 'u_radius'), 90 * pixelRatio);
			gl.uniform1i(gl.getUniformLocation(program, 'u_effect'), effects.indexOf(effect));
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		},

		onRemove(_map, gl) {
			gl.deleteProgram(program);
			gl.deleteTexture(copy);
		}
	};
}
