// A copy of the heights over a box of global vertices, for long jobs that
// work on many vertices: read from the chunks once (row by row, straight from
// their arrays) instead of a lookup per vertex.
import { TerrainChunkData, TerrainGrid } from 'omega-game-engine';

/** The global vertices a chunk and a box share. */
interface Span { i0: number; j0: number; i1: number; j1: number }

/** Heights over a box of global vertices (gi0..gi0 + W − 1, gj0..gj0 + H − 1). */
export class HeightBox {
  readonly heights: Float32Array;
  /** 1 where a chunk holds the vertex. */
  readonly has: Uint8Array;

  constructor(readonly gi0: number, readonly gj0: number, readonly W: number, readonly H: number) {
    this.heights = new Float32Array(W * H);
    this.has = new Uint8Array(W * H);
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
  static read(grid: TerrainGrid, gi0: number, gj0: number, gi1: number, gj1: number): HeightBox {
    const box = new HeightBox(gi0, gj0, gi1 - gi0 + 1, gj1 - gj0 + 1);
    for (const c of grid.all()) box.copy(c, grid.settings.resolution);
    return box;
  }

  private copy(c: TerrainChunkData, n: number): void {
    const span = this.overlap(c, n);
    if (!span) return;
    const n1 = n + 1;
    for (let gj = span.j0; gj <= span.j1; gj++) {
      const row = (gj - c.cz * n) * n1 - c.cx * n, out = (gj - this.gj0) * this.W - this.gi0;
      for (let gi = span.i0; gi <= span.i1; gi++) {
        this.heights[out + gi] = c.heights[row + gi];
        this.has[out + gi] = 1;
      }
    }
  }

  private overlap(c: TerrainChunkData, n: number): Span | null {
    const i0 = Math.max(c.cx * n, this.gi0), i1 = Math.min((c.cx + 1) * n, this.gi0 + this.W - 1);
    const j0 = Math.max(c.cz * n, this.gj0), j1 = Math.min((c.cz + 1) * n, this.gj0 + this.H - 1);
    return i0 > i1 || j0 > j1 ? null : { i0, j0, i1, j1 };
  }
}
