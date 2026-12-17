/**
 * Fewer triangles for far levels of detail, by vertex clustering: the mesh's
 * box is cut into a grid, the corners in one cell become one, and triangles
 * that collapse are dropped. Coarse, but fast and safe on any mesh. The grid
 * is the finest one that meets the triangle budget. Pure.
 */
import { RawMesh } from '../bake/mesh-bake';

/** Grid sizes tried, from the finest. */
const MAX_GRID = 256;
const MIN_GRID = 2;

/** Makes meshes with fewer triangles. */
export class MeshSimplifier {
  /**
   * The mesh with at most about `target` triangles.
   * @param raw The mesh.
   * @param target The triangle budget (at least 1).
   * @returns The simplified mesh, or the mesh itself when it is already within the budget.
   */
  static simplify(raw: RawMesh, target: number): RawMesh {
    const triangles = raw.indices.length / 3;
    if (triangles <= target) return raw;
    let lo = MIN_GRID, hi = MAX_GRID;
    let best = MeshSimplifier.cluster(raw, MIN_GRID);
    // The triangle count grows with the grid: search the largest grid within the budget.
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const m = MeshSimplifier.cluster(raw, mid);
      if (m.indices.length / 3 <= target) {
        best = m;
        lo = mid + 1;
      } else hi = mid - 1;
    }
    return best;
  }

  /**
   * Clusters the mesh's corners on a grid of `grid` cells along its longest side.
   * @param raw The mesh.
   * @param grid Cells along the longest side.
   */
  static cluster(raw: RawMesh, grid: number): RawMesh {
    const count = raw.positions.length / 3;
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < count; i++) {
      for (let a = 0; a < 3; a++) {
        min[a] = Math.min(min[a], raw.positions[i * 3 + a]);
        max[a] = Math.max(max[a], raw.positions[i * 3 + a]);
      }
    }
    const cell = Math.max(max[0] - min[0], max[1] - min[1], max[2] - min[2], 1e-6) / grid;
    const ids = new Map<string, number>();
    const of = new Int32Array(count);
    const sums: number[][] = [];
    for (let i = 0; i < count; i++) {
      const key = [0, 1, 2].map((a) => Math.floor((raw.positions[i * 3 + a] - min[a]) / cell)).join(',');
      let id = ids.get(key);
      if (id === undefined) {
        id = sums.length;
        ids.set(key, id);
        sums.push([0, 0, 0, 0, 0, 0, 0, 0, 0]);
      }
      of[i] = id;
      const s = sums[id];
      for (let a = 0; a < 3; a++) {
        s[a] += raw.positions[i * 3 + a];
        s[3 + a] += raw.normals[i * 3 + a] ?? 0;
      }
      s[6] += raw.uvs[i * 2] ?? 0;
      s[7] += raw.uvs[i * 2 + 1] ?? 0;
      s[8]++;
    }
    const out: RawMesh = { positions: [], normals: [], uvs: [], indices: [] };
    for (const s of sums) {
      const k = s[8];
      out.positions.push(s[0] / k, s[1] / k, s[2] / k);
      const l = Math.hypot(s[3], s[4], s[5]) || 1;
      out.normals.push(s[3] / l, s[4] / l, s[5] / l);
      out.uvs.push(s[6] / k, s[7] / k);
    }
    const seen = new Set<string>();
    for (let t = 0; t + 2 < raw.indices.length; t += 3) {
      const a = of[raw.indices[t]], b = of[raw.indices[t + 1]], c = of[raw.indices[t + 2]];
      if (a === b || b === c || a === c) continue;
      // The same triangle twice (same corners, same winding) is drawn once.
      const r = Math.min(a, b, c);
      const key = r === a ? `${a},${b},${c}` : r === b ? `${b},${c},${a}` : `${c},${a},${b}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.indices.push(a, b, c);
    }
    return MeshSimplifier.compact(out);
  }

  /** Drops corners no triangle uses. */
  private static compact(m: RawMesh): RawMesh {
    const map = new Map<number, number>();
    const out: RawMesh = { positions: [], normals: [], uvs: [], indices: [] };
    for (const i of m.indices) {
      let j = map.get(i);
      if (j === undefined) {
        j = map.size;
        map.set(i, j);
        out.positions.push(m.positions[i * 3], m.positions[i * 3 + 1], m.positions[i * 3 + 2]);
        out.normals.push(m.normals[i * 3], m.normals[i * 3 + 1], m.normals[i * 3 + 2]);
        out.uvs.push(m.uvs[i * 2], m.uvs[i * 2 + 1]);
      }
      out.indices.push(j);
    }
    return out;
  }
}

