import { TerrainBehaviour } from 'omega-game-engine';
import { TerrainPlacement } from './terrain-placement';

/** Bends a terrain's ground near a shared edge to meet its neighbours' heights. */
export class TerrainStitcher {
  /**
   * Determines the maximum distance (in meters) over which terrain height blending should occur.
   * This is capped at 32 meters or one-quarter of the terrain's size, whichever is smaller.
   *
   * @param terrain The terrain behaviour instance.
   * @returns The blending distance.
   */
  static distance(terrain: TerrainBehaviour): number {
    return Math.min(32, terrain.settings.size / 4);
  }

  /**
   * Modifies the height data of a terrain to smoothly blend its ground height
   * with its neighbours at shared edges. The blending effect fades further away from the edge.
   *
   * @param terrain The terrain whose heights are to be modified.
   * @param neighbours An array of neighbouring terrain behaviours.
   * @param undoable If true, height modifications are recorded for undo operations.
   * @returns True if any height changes were made, false otherwise.
   */
  static stitch(terrain: TerrainBehaviour, neighbours: TerrainBehaviour[], undoable = true): boolean {
    const blend = TerrainStitcher.distance(terrain);
    const own = TerrainPlacement.footprint(terrain);
    const boxes = neighbours
      .map((t) => ({ t, box: TerrainPlacement.footprint(t) }))
      .filter(({ box }) => box.x0 <= own.x1 + 0.01 && box.x1 >= own.x0 - 0.01 && box.z0 <= own.z1 + 0.01 && box.z1 >= own.z0 - 0.01);
    if (!boxes.length) return false;

    terrain.transform.updateMatrices();
    const p = terrain.transform.worldPosition;
    const n = terrain.settings.resolution, size = terrain.settings.size, cell = size / n;
    const inset = Math.min(cell, 0.05);
    let changed = false;
    if (undoable) terrain.beginStroke('heights');
    for (const c of terrain.grid.all()) {
      let touched = false;
      for (let j = 0; j <= n; j++) {
        for (let i = 0; i <= n; i++) {
          const x = p[0] + c.cx * size + i * cell, z = p[2] + c.cz * size + j * cell;
          // The nearest neighbour edge and the neighbour's ground just inside it.
          let target: number | undefined, dist = blend;
          for (const { t, box } of boxes) {
            const qx = Math.min(Math.max(x, box.x0 + inset), box.x1 - inset);
            const qz = Math.min(Math.max(z, box.z0 + inset), box.z1 - inset);
            const d = Math.max(Math.hypot(qx - x, qz - z) - inset, 0);
            if (d >= dist) continue;
            const h = t.heightAt(qx, qz, true);
            if (h === undefined) continue;
            dist = d;
            target = h - p[1];
          }
          if (target === undefined) continue;
          if (!touched) { if (undoable) terrain.history.save(c); touched = true; }
          const k = j * (n + 1) + i;
          const s = dist / blend, w = 1 - s * s * (3 - 2 * s);
          c.heights[k] += (target - c.heights[k]) * w;
        }
      }
      if (touched) { c.heightVersion++; changed = true; }
    }
    if (undoable) terrain.endStroke();
    return changed;
  }
}
