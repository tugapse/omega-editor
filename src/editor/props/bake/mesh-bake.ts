/**
 * Turns generated geometry into the baked vertex format (prop-vertices.ts).
 * Pure: plain arrays in, typed arrays out.
 */
import { BakedMesh, EXTRA, VERTEX_FLOATS, VERTEX_LAYOUT } from '../format/prop-vertices';

/** Geometry as generators give it: flat arrays (xyz, xyz, uv) and triangle indices. */
export interface RawMesh {
  positions: number[];
  normals: number[];
  uvs: number[];
  indices: number[];
}

/** The per-vertex values baked into `extra`. */
export interface VertexExtra {
  tint: number;
  windLevel: number;
  windPhase: number;
  ao: number;
}

/** Gives the extra values of a vertex from its position, normal, uv and index. */
export type ExtraFn = (p: [number, number, number], n: [number, number, number], uv: [number, number], index: number) => VertexExtra;

const NO_EXTRA: VertexExtra = { tint: 0.5, windLevel: 0, windPhase: 0, ao: 1 };

/** Turns raw meshes into baked vertices, and measures and unwraps them. */
export class MeshBake {
  /**
   * Interleaves a mesh into the baked vertex format.
   * @param raw The geometry.
   * @param extra The extra values per vertex; absent: neutral tint, no wind, no AO.
   * @returns The baked mesh.
   */
  static bake(raw: RawMesh, extra?: ExtraFn): BakedMesh {
    const count = raw.positions.length / 3;
    const out = new Float32Array(count * VERTEX_FLOATS);
    const { position: P, normal: N, uv: U, extra: X } = VERTEX_LAYOUT;
    for (let i = 0; i < count; i++) {
      const o = i * VERTEX_FLOATS;
      const p: [number, number, number] = [raw.positions[i * 3], raw.positions[i * 3 + 1], raw.positions[i * 3 + 2]];
      const n: [number, number, number] = [raw.normals[i * 3] ?? 0, raw.normals[i * 3 + 1] ?? 1, raw.normals[i * 3 + 2] ?? 0];
      out.set(p, o + P.offset);
      out.set(n, o + N.offset);
      const uv: [number, number] = [raw.uvs[i * 2] ?? 0, raw.uvs[i * 2 + 1] ?? 0];
      out[o + U.offset] = uv[0];
      out[o + U.offset + 1] = uv[1];
      const e = extra ? extra(p, n, uv, i) : NO_EXTRA;
      out[o + X.offset + EXTRA.tint] = e.tint;
      out[o + X.offset + EXTRA.windLevel] = e.windLevel;
      out[o + X.offset + EXTRA.windPhase] = e.windPhase;
      out[o + X.offset + EXTRA.ao] = e.ao;
    }
    return { vertices: out, indices: Uint32Array.from(raw.indices) };
  }

  /**
   * Box-projected texture coordinates: each triangle takes the plane its normal
   * faces most (x, y or z), and corners shared by triangles on different planes
   * are split. With positions in about -0.5…0.5 (y 0…1), the uvs fall in 0…1.
   * @param raw The geometry (its uvs are ignored).
   * @param tile Picks the atlas tile of a triangle from its face normal: the uvs
   *   of tile k of `tiles` are squeezed into [k / tiles, (k + 1) / tiles] across.
   * @param tiles The number of tiles across the atlas.
   * @returns New geometry with uvs.
   */
  static boxUnwrap(raw: RawMesh, tile: (normal: [number, number, number]) => number = () => 0, tiles = 1): RawMesh {
    const out: RawMesh = { positions: [], normals: [], uvs: [], indices: [] };
    const made = new Map<string, number>();
    const pos = (i: number): [number, number, number] => [raw.positions[i * 3], raw.positions[i * 3 + 1], raw.positions[i * 3 + 2]];
    for (let t = 0; t < raw.indices.length; t += 3) {
      const [a, b, c] = [raw.indices[t], raw.indices[t + 1], raw.indices[t + 2]];
      const pa = pos(a), pb = pos(b), pc = pos(c);
      const e1 = [pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2]];
      const e2 = [pc[0] - pa[0], pc[1] - pa[1], pc[2] - pa[2]];
      const fn: [number, number, number] = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
      const len = Math.hypot(fn[0], fn[1], fn[2]) || 1;
      fn[0] /= len; fn[1] /= len; fn[2] /= len;
      const ax = Math.abs(fn[0]), ay = Math.abs(fn[1]), az = Math.abs(fn[2]);
      const axis = ay >= ax && ay >= az ? 1 : ax >= az ? 0 : 2;
      const k = Math.min(Math.max(Math.floor(tile(fn)), 0), tiles - 1);
      for (const i of [a, b, c]) {
        const key = `${i}:${axis}:${k}`;
        let j = made.get(key);
        if (j === undefined) {
          const p = pos(i);
          const [u, v] = axis === 1 ? [p[0] + 0.5, p[2] + 0.5] : axis === 0 ? [p[2] + 0.5, p[1]] : [p[0] + 0.5, p[1]];
          j = out.positions.length / 3;
          out.positions.push(...p);
          out.normals.push(raw.normals[i * 3], raw.normals[i * 3 + 1], raw.normals[i * 3 + 2]);
          out.uvs.push((k + MeshBake.clamp01(u)) / tiles, MeshBake.clamp01(v));
          made.set(key, j);
        }
        out.indices.push(j);
      }
    }
    return out;
  }

  /**
   * The bounds of a set of meshes in prop units.
   * @param meshes Baked meshes.
   * @returns Highest point and widest radius on the ground.
   */
  static bounds(meshes: BakedMesh[]): { height: number; radius: number } {
    let height = 0;
    let radius = 0;
    for (const m of meshes) {
      for (let o = 0; o < m.vertices.length; o += VERTEX_FLOATS) {
        height = Math.max(height, m.vertices[o + 1]);
        radius = Math.max(radius, Math.hypot(m.vertices[o], m.vertices[o + 2]));
      }
    }
    return { height, radius };
  }

  private static clamp01(x: number): number {
    return Math.min(Math.max(x, 0), 1);
  }
}

