/**
 * Compiles and links a WebGL2 program, and throws with the driver's log when
 * something is wrong. A shader that fails silently draws nothing, which is
 * much harder to debug than an exception.
 */
export function createProgram(
	gl: WebGL2RenderingContext,
	vertexSource: string,
	fragmentSource: string,
	/** Attribute locations to fix before linking, so that several programs can share a VAO. */
	attributeLocations: Record<string, number> = {}
): WebGLProgram {
	const vertexShader = compile(gl, gl.VERTEX_SHADER, vertexSource);
	let fragmentShader: WebGLShader;
	try {
		fragmentShader = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
	} catch (error) {
		gl.deleteShader(vertexShader);
		throw error;
	}
	const shaders = [vertexShader, fragmentShader];
	const program = gl.createProgram();
	for (const shader of shaders) gl.attachShader(program, shader);
	for (const [name, location] of Object.entries(attributeLocations)) {
		gl.bindAttribLocation(program, location, name);
	}
	gl.linkProgram(program);
	// The program keeps the compiled code, so the shader objects can go.
	for (const shader of shaders) gl.deleteShader(shader);

	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
		const log = gl.getProgramInfoLog(program);
		gl.deleteProgram(program);
		throw new Error(`Program failed to link: ${log}`);
	}
	return program;
}

function compile(gl: WebGL2RenderingContext, type: GLenum, source: string): WebGLShader {
	const shader = gl.createShader(type);
	if (!shader) throw new Error('The WebGL context is lost');
	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
		const log = gl.getShaderInfoLog(shader);
		gl.deleteShader(shader);
		throw new Error(`Shader failed to compile: ${log}`);
	}
	return shader;
}

/**
 * Creates a vertex array object with one float32 attribute per entry, each in
 * its own buffer. Returns the VAO and a function that frees everything.
 */
export function createVertexArray(
	gl: WebGL2RenderingContext,
	program: WebGLProgram,
	attributes: Record<string, { data: Float32Array; size: number }>
): { vao: WebGLVertexArrayObject; destroy: () => void } {
	const vao = gl.createVertexArray();
	const buffers: WebGLBuffer[] = [];
	gl.bindVertexArray(vao);
	for (const [name, { data, size }] of Object.entries(attributes)) {
		const location = gl.getAttribLocation(program, name);
		if (location < 0) continue; // the shader does not use it
		const buffer = gl.createBuffer();
		buffers.push(buffer);
		gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
		gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
		gl.enableVertexAttribArray(location);
		gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
	}
	gl.bindVertexArray(null);
	return {
		vao,
		destroy() {
			gl.deleteVertexArray(vao);
			for (const buffer of buffers) gl.deleteBuffer(buffer);
		}
	};
}
