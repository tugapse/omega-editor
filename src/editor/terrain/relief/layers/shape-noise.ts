/** The smooth, seeded noise that makes the outlines of shapes wander. */
export class ShapeNoise {
  /**
   * Smooth value noise.
   * @returns -1 to 1.
   */
  static value(x: number, z: number, s: number): number {
    const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j;
    const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
    const a = ShapeNoise.hash(i, j, s), b = ShapeNoise.hash(i + 1, j, s), c = ShapeNoise.hash(i, j + 1, s), d = ShapeNoise.hash(i + 1, j + 1, s);
    return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1;
  }

  /**
   * Two octaves of value noise with waves about `scale` across.
   * @returns About -1 to 1.
   */
  static fbm(x: number, z: number, s: number, scale: number): number {
    const k = 1 / Math.max(scale, 1e-6);
    return ShapeNoise.value(x * k, z * k, s) * 0.65 + ShapeNoise.value(x * k * 2.1, z * k * 2.1, s + 9) * 0.35;
  }

  /**
   * Hermite step from 0 at `a` to 1 at `b` (either order).
   * @returns 0 to 1.
   */
  static smoothstep(a: number, b: number, x: number): number {
    if (a === b) return x < a ? 0 : 1;
    const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
    return t * t * (3 - 2 * t);
  }

  private static hash(i: number, j: number, s: number): number {
    const v = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453;
    return v - Math.floor(v);
  }
}
