// A copy of the heights over a box of global vertices, for long jobs that
// work on many vertices: read from the chunks once (row by row, straight from
// their arrays) instead of a lookup per vertex.
import { TerrainChunkData, TerrainGrid } from 'omega-game-engine';

/** Heights over a box of global vertices (gi0..gi0 + W − 1, gj0..gj0 + H − 1). */
export interface HeightBox {
  gi0: number;
  gj0: number;
  W: number;
  H: number;
  heights: Float32Array;
  /** 1 where a chunk holds the vertex. */
  has: Uint8Array;
}

/**
 * Copies the heights of the chunks over a box of global vertices.
 * @param grid The grid.
 * @param gi0 First global vertex column.
 * @param gj0 First global vertex row.
 * @param gi1 Last global vertex column.
 * @param gj1 Last global vertex row.
 * @returns The box.
 */
export function readBox(grid: TerrainGrid, gi0: number, gj0: number, gi1: number, gj1: number): HeightBox {
  const W = gi1 - gi0 + 1, H = gj1 - gj0 + 1;
  const box: HeightBox = { gi0, gj0, W, H, heights: new Float32Array(W * H), has: new Uint8Array(W * H) };
  const n = grid.settings.resolution, n1 = n + 1;
  for (const c of grid.all()) {
    const span = overlap(c, n, box);
    if (!span) continue;
    for (let gj = span.j0; gj <= span.j1; gj++) {
      const row = (gj - c.cz * n) * n1 - c.cx * n, out = (gj - gj0) * W - gi0;
      for (let gi = span.i0; gi <= span.i1; gi++) {
        box.heights[out + gi] = c.heights[row + gi];
        box.has[out + gi] = 1;
      }
    }
  }
  return box;
}

/**
 * The global vertices a chunk and a box share.
 * @param c The chunk.
 * @param n The grid resolution.
 * @param box The box.
 * @returns The shared span, or null.
 */
function overlap(c: TerrainChunkData, n: number, box: HeightBox): { i0: number; j0: number; i1: number; j1: number } | null {
  const i0 = Math.max(c.cx * n, box.gi0), i1 = Math.min((c.cx + 1) * n, box.gi0 + box.W - 1);
  const j0 = Math.max(c.cz * n, box.gj0), j1 = Math.min((c.cz + 1) * n, box.gj0 + box.H - 1);
  return i0 > i1 || j0 > j1 ? null : { i0, j0, i1, j1 };
}
