import { MercatorCoordinate, type CustomLayerInterface, type Map } from 'maplibre-gl';
import { createProgram, createVertexArray } from './gl';

export interface DiscsLayer extends CustomLayerInterface {
	/** Whether the discs go through a texture of their own first. */
	setOffscreen(offscreen: boolean): void;
	setOpacity(opacity: number): void;
}

const discVertexSource = `#version 300 es
uniform mat4 u_matrix;
uniform vec2 u_center;
in vec2 a_corner;
out vec2 v_corner;

void main() {
	v_corner = a_corner;
	gl_Position = u_matrix * vec4(u_center + a_corner * 0.008, 0.0, 1.0);
}`;

const discFragmentSource = `#version 300 es
precision mediump float;
uniform vec3 u_color;
uniform float u_opacity;
in vec2 v_corner;
out vec4 fragColor;

void main() {
	if (length(v_corner) > 1.0) discard;
	fragColor = vec4(u_color, 1.0) * u_opacity;
}`;

const compositeVertexSource = `#version 300 es
void main() {
	vec2 corner = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
	gl_Position = vec4(corner, 0.0, 1.0);
}`;

const compositeFragmentSource = `#version 300 es
precision mediump float;
uniform sampler2D u_texture;
uniform float u_opacity;
out vec4 fragColor;

void main() {
	// The texture holds premultiplied colour, so scaling all four channels fades it
	fragColor = texelFetch(u_texture, ivec2(gl_FragCoord.xy), 0) * u_opacity;
}`;

const discs = [
	{ lngLat: [8, 50], color: [0.9, 0.2, 0.3] },
	{ lngLat: [11.5, 50], color: [0.2, 0.6, 0.9] },
	{ lngLat: [9.75, 52.2], color: [0.95, 0.75, 0.1] }
].map(({ lngLat, color }) => ({
	center: MercatorCoordinate.fromLngLat(lngLat as [number, number]),
	color
}));

/** Three overlapping discs that fade as a group, or each on its own. */
export function createDiscsLayer(): DiscsLayer {
	let map: Map;
	let discProgram: WebGLProgram;
	let compositeProgram: WebGLProgram;
	let quad: ReturnType<typeof createVertexArray>;
	let framebuffer: WebGLFramebuffer;
	let texture: WebGLTexture;
	let size = [0, 0];
	let offscreen = true;
	let opacity = 0.5;
	const matrix = new Float32Array(16);

	function drawDiscs(gl: WebGL2RenderingContext, discOpacity: number) {
		gl.useProgram(discProgram);
		gl.uniformMatrix4fv(gl.getUniformLocation(discProgram, 'u_matrix'), false, matrix);
		gl.uniform1f(gl.getUniformLocation(discProgram, 'u_opacity'), discOpacity);
		gl.bindVertexArray(quad.vao);
		for (const disc of discs) {
			gl.uniform2f(gl.getUniformLocation(discProgram, 'u_center'), disc.center.x, disc.center.y);
			gl.uniform3fv(gl.getUniformLocation(discProgram, 'u_color'), disc.color);
			gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
		}
		gl.bindVertexArray(null);
	}

	return {
		id: 'discs',
		type: 'custom',

		setOffscreen(next) {
			offscreen = next;
			map?.triggerRepaint();
		},

		setOpacity(next) {
			opacity = next;
			map?.triggerRepaint();
		},

		onAdd(addedMap, gl) {
			map = addedMap;
			discProgram = createProgram(gl, discVertexSource, discFragmentSource);
			compositeProgram = createProgram(gl, compositeVertexSource, compositeFragmentSource);
			quad = createVertexArray(gl, discProgram, {
				a_corner: { data: new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), size: 2 }
			});
			framebuffer = gl.createFramebuffer();
			texture = gl.createTexture();
		},

		// Runs before MapLibre starts drawing to the canvas. Nothing is bound
		// for us here: the layer brings its own framebuffer.
		prerender(gl, args) {
			if (!offscreen) return;
			const [width, height] = [gl.drawingBufferWidth, gl.drawingBufferHeight];
			matrix.set(args.defaultProjectionData.mainMatrix);

			gl.activeTexture(gl.TEXTURE0);
			gl.bindTexture(gl.TEXTURE_2D, texture);
			gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
			if (size[0] !== width || size[1] !== height) {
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
				gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
				size = [width, height];
			}
			gl.bindTexture(gl.TEXTURE_2D, null);

			// Only blending is set up on entry to prerender(); set the rest
			gl.viewport(0, 0, width, height);
			gl.disable(gl.DEPTH_TEST);
			gl.disable(gl.STENCIL_TEST);
			gl.clearColor(0, 0, 0, 0);
			gl.clear(gl.COLOR_BUFFER_BIT);

			// Fully opaque discs: where they overlap, the later one simply wins
			drawDiscs(gl, 1);
			// No need to unbind the framebuffer: MapLibre rebinds the canvas itself
		},

		render(gl, args) {
			if (offscreen) {
				// Fade the finished picture once
				gl.useProgram(compositeProgram);
				gl.activeTexture(gl.TEXTURE0);
				gl.bindTexture(gl.TEXTURE_2D, texture);
				gl.uniform1i(gl.getUniformLocation(compositeProgram, 'u_texture'), 0);
				gl.uniform1f(gl.getUniformLocation(compositeProgram, 'u_opacity'), opacity);
				gl.drawArrays(gl.TRIANGLES, 0, 3);
			} else {
				// Fade every disc: overlaps show through each other
				matrix.set(args.defaultProjectionData.mainMatrix);
				drawDiscs(gl, opacity);
			}
		},

		onRemove(_map, gl) {
			gl.deleteProgram(discProgram);
			gl.deleteProgram(compositeProgram);
			gl.deleteFramebuffer(framebuffer);
			gl.deleteTexture(texture);
			quad.destroy();
		}
	};
}
