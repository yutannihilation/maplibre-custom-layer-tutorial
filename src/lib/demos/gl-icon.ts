import type { Map, StyleImageInterface, StyleImageWebGLTarget } from 'maplibre-gl';
import { createProgram } from './gl';
import { watchOnScreen } from './on-screen';

const vertexSource = `#version 300 es
out vec2 v_position; // -1..1 across the icon
void main() {
	vec2 corner = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
	v_position = corner;
	gl_Position = vec4(corner, 0.0, 1.0);
}`;

const fragmentSource = `#version 300 es
precision mediump float;
uniform float u_phase;
in vec2 v_position;
out vec4 fragColor;

void main() {
	float distance = length(v_position);
	float dot_ = smoothstep(0.34, 0.28, distance);
	float halo = (1.0 - u_phase) * smoothstep(u_phase, u_phase - 0.08, distance) * 0.5;
	float alpha = max(dot_, halo * step(distance, 1.0));
	fragColor = vec4(vec3(0.1, 0.45, 0.95) * alpha, alpha); // premultiplied, as in a layer
}`;

/**
 * A pulsing dot that is drawn by a shader straight into the icon atlas.
 * MapLibre then places it like any other icon: collisions, rotation, globe.
 */
export function createPulsingIcon(map: Map): StyleImageInterface {
	let gl: WebGL2RenderingContext | undefined;
	let program: WebGLProgram | undefined;
	let framebuffer: WebGLFramebuffer | undefined;
	let onScreen: ReturnType<typeof watchOnScreen> | undefined;

	return {
		width: 64,
		height: 64,

		// Called once a frame while the icon is in use. Returning true tells
		// MapLibre the image changed; asking for a repaint keeps the frames
		// coming, for as long as the map is in view.
		render() {
			onScreen ??= watchOnScreen(map);
			if (onScreen.visible) map.triggerRepaint();
			return true;
		},

		data: {
			renderWithWebGL({ gl: context, texture, x, y, width, height }: StyleImageWebGLTarget) {
				if (!program) {
					gl = context;
					program = createProgram(gl, vertexSource, fragmentSource);
					framebuffer = gl.createFramebuffer();
				}
				// Draw into the atlas texture through a framebuffer of our own…
				context.bindFramebuffer(context.FRAMEBUFFER, framebuffer!);
				context.framebufferTexture2D(
					context.FRAMEBUFFER,
					context.COLOR_ATTACHMENT0,
					context.TEXTURE_2D,
					texture,
					0
				);
				// …and only into this icon's slot of it
				context.viewport(x, y, width, height);
				// Unlike in a layer's render(), blending is not set up here.
				// The slot is repainted in full, so it is switched off.
				context.disable(context.BLEND);
				context.useProgram(program);
				context.uniform1f(
					context.getUniformLocation(program, 'u_phase'),
					(performance.now() / 1500) % 1
				);
				context.drawArrays(context.TRIANGLES, 0, 3);
			}
		},

		// Also called when the WebGL context is lost, after which the image is
		// used again without being added again. Everything above is therefore
		// created on first use, and everything here is reset to "not created".
		onRemove() {
			onScreen?.stop();
			onScreen = undefined;
			if (gl && program) gl.deleteProgram(program);
			if (gl && framebuffer) gl.deleteFramebuffer(framebuffer);
			program = undefined;
			framebuffer = undefined;
		}
	};
}
