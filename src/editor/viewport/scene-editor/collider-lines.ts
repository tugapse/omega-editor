import { ColliderShape } from 'omega-game-engine';

/**
 * @typedef {Array<[number, number, number]>} Line
 * A sequence of 3D points defining a line or wire.
 */
export type Line = [number, number, number][];

/** The lines that outline colliders. */
export class ColliderLines {
  /**
   * The wires of a shape, in the collider's space (before its offset).
   * @param {ColliderShape} shape The shape definition.
   * @returns {Line[]} An array of lines representing the shape's wireframe.
   */
  static of(shape: ColliderShape): Line[] {
    switch (shape.type) {
      case "box": {
        const [x, y, z] = shape.halfExtents;
        const c = (
          sx: number,
          sy: number,
          sz: number,
        ): [number, number, number] => [sx * x, sy * y, sz * z];
        return [
          [c(-1, -1, -1), c(1, -1, -1), c(1, -1, 1), c(-1, -1, 1), c(-1, -1, -1)],
          [c(-1, 1, -1), c(1, 1, -1), c(1, 1, 1), c(-1, 1, 1), c(-1, 1, -1)],
          [c(-1, -1, -1), c(-1, 1, -1)],
          [c(1, -1, -1), c(1, 1, -1)],
          [c(1, -1, 1), c(1, 1, 1)],
          [c(-1, -1, 1), c(-1, 1, 1)],
        ];
      }
      case "sphere":
        return [
          ColliderLines.circle([0, 0, 0], 0, 2, shape.radius),
          ColliderLines.circle([0, 0, 0], 0, 1, shape.radius),
          ColliderLines.circle([0, 0, 0], 2, 1, shape.radius),
        ];
      case "capsule": {
        const { radius: r, halfHeight: h } = shape;
        return [
          ColliderLines.circle([0, h, 0], 0, 2, r),
          ColliderLines.circle([0, -h, 0], 0, 2, r),
          [
            [r, -h, 0],
            [r, h, 0],
          ],
          [
            [-r, -h, 0],
            [-r, h, 0],
          ],
          [
            [0, -h, r],
            [0, h, r],
          ],
          [
            [0, -h, -r],
            [0, h, -r],
          ],
          ColliderLines.circle([0, h, 0], 0, 1, r, 0, Math.PI, 16),
          ColliderLines.circle([0, -h, 0], 0, 1, r, Math.PI, Math.PI * 2, 16),
          ColliderLines.circle([0, h, 0], 2, 1, r, 0, Math.PI, 16),
          ColliderLines.circle([0, -h, 0], 2, 1, r, Math.PI, Math.PI * 2, 16),
        ];
      }
      case "cylinder": {
        const { radius: r, halfHeight: h } = shape;
        return [
          ColliderLines.circle([0, h, 0], 0, 2, r),
          ColliderLines.circle([0, -h, 0], 0, 2, r),
          [
            [r, -h, 0],
            [r, h, 0],
          ],
          [
            [-r, -h, 0],
            [-r, h, 0],
          ],
          [
            [0, -h, r],
            [0, h, r],
          ],
          [
            [0, -h, -r],
            [0, h, -r],
          ],
        ];
      }
      default:
        return [];
    }
  }

  /**
   * A circle around `c` in the plane of axes a and b (0 x, 1 y, 2 z).
   * @param {[number, number, number]} c The center point of the circle.
   * @param {number} a The index of the first axis (0, 1, or 2).
   * @param {number} b The index of the second axis (0, 1, or 2).
   * @param {number} r The radius of the circle.
   * @param {number} [from=0] The starting angle in radians.
   * @param {number} [to=Math.PI * 2] The ending angle in radians.
   * @param {number} [n=32] The number of segments to approximate the circle.
   * @returns {Line} An array of points defining the circle.
   */
  private static circle(
    c: [number, number, number],
    a: number,
    b: number,
    r: number,
    from = 0,
    to = Math.PI * 2,
    n = 32,
  ): Line {
    const line: Line = [];
    for (let i = 0; i <= n; i++) {
      const t = from + (to - from) * (i / n);
      const p: [number, number, number] = [c[0], c[1], c[2]];
      p[a] += Math.cos(t) * r;
      p[b] += Math.sin(t) * r;
      line.push(p);
    }
    return line;
  }
}
