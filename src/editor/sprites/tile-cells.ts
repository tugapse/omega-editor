import { mat4, vec3, vec4 } from 'gl-matrix';

/**
 * Where a ray meets a tilemap's plane, as a cell: the map lies in its
 * entity's local XY plane, cell (0, 0) at the origin, `tileSize` units a cell.
 */
export class TileCells {
  /** The local x, y where the ray crosses the local z = 0 plane, or null when it runs along it or away. */
  static localHit(origin: vec3, direction: vec3, model: mat4): [number, number] | null {
    const inverse = mat4.invert(mat4.create(), model);
    if (!inverse) return null;
    const o = vec4.transformMat4(vec4.create(), [origin[0], origin[1], origin[2], 1], inverse);
    const d = vec4.transformMat4(vec4.create(), [direction[0], direction[1], direction[2], 0], inverse);
    if (Math.abs(d[2]) < 1e-9) return null;
    const t = -o[2] / d[2];
    if (t < 0) return null;
    return [o[0] + d[0] * t, o[1] + d[1] * t];
  }

  /** The cell under a local point, or null outside a width × height grid. */
  static cell(local: readonly [number, number], tileSize: number, width: number, height: number): [number, number] | null {
    const x = Math.floor(local[0] / tileSize), y = Math.floor(local[1] / tileSize);
    return x >= 0 && y >= 0 && x < width && y < height ? [x, y] : null;
  }

  /** The cells on the straight line between two cells (both included), so a fast stroke leaves no gaps. */
  static line(from: readonly [number, number], to: readonly [number, number]): [number, number][] {
    const out: [number, number][] = [];
    const steps = Math.max(Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1]));
    for (let i = 0; i <= steps; i++) {
      const t = steps === 0 ? 0 : i / steps;
      const c: [number, number] = [Math.round(from[0] + (to[0] - from[0]) * t), Math.round(from[1] + (to[1] - from[1]) * t)];
      if (!out.length || out[out.length - 1][0] !== c[0] || out[out.length - 1][1] !== c[1]) out.push(c);
    }
    return out;
  }
}
