/**
 * Returns `matrix * translate(x, y, z)`, computed in float64.
 * Matrices are column-major, as WebGL and gl-matrix have them.
 */
export function translate(matrix: ArrayLike<number>, x: number, y: number, z = 0): Float64Array {
	const out = Float64Array.from(matrix);
	for (let row = 0; row < 4; row++) {
		out[12 + row] += matrix[row] * x + matrix[4 + row] * y + matrix[8 + row] * z;
	}
	return out;
}
