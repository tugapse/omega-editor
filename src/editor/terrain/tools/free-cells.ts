import { TerrainBehaviour } from 'omega-game-engine';

/**
 * @typedef {object} FreeCell
 * @property {number} cx - The X coordinate of the cell.
 * @property {number} cz - The Z coordinate of the cell.
 * @property {number} y - The calculated mean height of the cell's rim.
 * @property {number} x0 - The minimum X coordinate of the cell.
 * @property {number} z0 - The minimum Z coordinate of the cell.
 * @property {number} x1 - The maximum X coordinate of the cell.
 * @property {number} z1 - The maximum Z coordinate of the cell.
 * @description Represents a free cell adjacent to existing terrain chunks.
 */
export interface FreeCell {
  cx: number;
  cz: number;
  y: number;
  x0: number;
  z0: number;
  x1: number;
  z1: number;
}

/** The free cells beside the chunks of a terrain. */
export class FreeCells {
  /**
   * Calculates all free cells adjacent to the terrain chunks.
   * @param {TerrainBehaviour} terrain - The terrain behaviour instance.
   * @returns {FreeCell[]} An array of free cell definitions.
   */
  static of(terrain: TerrainBehaviour): FreeCell[] {
    const grid = terrain.grid,
      size = grid.settings.size;
    return grid.freeNeighbours().map(([cx, cz]) => {
      const x0 = cx * size,
        z0 = cz * size,
        x1 = x0 + size,
        z1 = z0 + size;
      let sum = 0,
        n = 0;
      const edge = (ax: number, az: number, bx: number, bz: number) => {
        for (let k = 0; k <= 8; k++) {
          const h = grid.heightAt(
            ax + ((bx - ax) * k) / 8,
            az + ((bz - az) * k) / 8,
          );
          if (h !== undefined) {
            sum += h;
            n++;
          }
        }
      };
      // Just inside the chunk beside it: its edge (a point on the line belongs to one side only).
      const e = size * 1e-4;
      if (grid.get(cx - 1, cz)) edge(x0 - e, z0, x0 - e, z1);
      if (grid.get(cx + 1, cz)) edge(x1 + e, z0, x1 + e, z1);
      if (grid.get(cx, cz - 1)) edge(x0, z0 - e, x1, z0 - e);
      if (grid.get(cx, cz + 1)) edge(x0, z1 + e, x1, z1 + e);
      return { cx, cz, y: n ? sum / n : 0, x0, z0, x1, z1 };
    });
  }

  /**
   * Finds the first free cell intersected by a terrain-space ray.
   * @param {FreeCell[]} cells - Array of potential free cells.
   * @param {ArrayLike<number>} o - Ray origin [x, y, z].
   * @param {ArrayLike<number>} d - Ray direction [x, y, z].
   * @returns {{ cell: FreeCell; t: number } | null} The intersected cell and the distance parameter t, or null if no intersection.
   */
  static onRay(
    cells: FreeCell[],
    o: ArrayLike<number>,
    d: ArrayLike<number>,
  ): { cell: FreeCell; t: number } | null {
    let best: { cell: FreeCell; t: number } | null = null;
    if (Math.abs(d[1]) < 1e-6) return null;
    for (const c of cells) {
      const t = (c.y - o[1]) / d[1];
      if (t <= 0 || (best && t >= best.t)) continue;
      const x = o[0] + d[0] * t,
        z = o[2] + d[2] * t;
      if (x >= c.x0 && x <= c.x1 && z >= c.z0 && z <= c.z1) best = { cell: c, t };
    }
    return best;
  }
}
