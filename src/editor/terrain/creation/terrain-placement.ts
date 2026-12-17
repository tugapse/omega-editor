import { SceneEntity, TerrainBehaviour, Heightmaps } from 'omega-game-engine';
import { TerrainStitcher } from './terrain-stitcher';

/** A box on the ground (world x, z). */
export interface Footprint {
  x0: number;
  z0: number;
  x1: number;
  z1: number;
}

/** Places terrains side by side and snaps them to each other's edges. */
export class TerrainPlacement {
  /**
   * Calculates the bounding box footprint of a terrain on the ground plane.
   *
   * @param terrain The terrain behaviour instance.
   * @param at Optional world position to use as the reference point (defaults to terrain's world position).
   * @returns The Footprint defining the terrain's area on the ground.
   */
  static footprint(terrain: TerrainBehaviour, at?: { x: number; z: number }): Footprint {
    const a = Heightmaps.areaOf(terrain.grid);
    const t = terrain.transform;
    const p = at ?? { x: t.worldPosition[0], z: t.worldPosition[2] };
    const sx = t.localScale[0] || 1, sz = t.localScale[2] || 1;
    return { x0: p.x + a.x0 * sx, z0: p.z + a.z0 * sz, x1: p.x + a.x1 * sx, z1: p.z + a.z1 * sz };
  }

  /**
   * Retrieves all terrain behaviours in a scene, excluding a specified terrain.
   *
   * @param objects An array of all scene entities.
   * @param except Optional TerrainBehaviour to exclude from the results.
   * @returns An array of TerrainBehaviour instances that are not transient and are not the excluded terrain.
   */
  static others(objects: SceneEntity[], except?: TerrainBehaviour): TerrainBehaviour[] {
    const out: TerrainBehaviour[] = [];
    for (const o of objects) {
      if (o.transient) continue;
      const t = o.getBehaviour(TerrainBehaviour);
      if (t && t !== except) out.push(t);
    }
    return out;
  }

  /**
   * Calculates the required position offset for a new terrain to be placed adjacent
   * to a set of existing terrains, ensuring it touches the furthest eastern edge.
   *
   * @param own The footprint of the terrain being placed.
   * @param others An array of footprints of the existing terrains.
   * @returns An object containing the required x and z offset, and an index indicating which neighbour it is beside.
   */
  static beside(own: Footprint, others: Footprint[]): { x: number; z: number; beside: number } {
    if (!others.length) return { x: 0, z: 0, beside: -1 };
    let beside = 0;
    others.forEach((o, i) => { if (o.x1 > others[beside].x1) beside = i; });
    const east = others[beside];
    return { x: east.x1 - own.x0, z: east.z0 - own.z0, beside };
  }

  /**
   * Calculates the world position required to center a terrain on the origin
   * based on its grid area.
   *
   * @param terrain The terrain behaviour instance.
   * @returns An object containing the centered x and z coordinates.
   */
  static centred(terrain: TerrainBehaviour): { x: number; z: number } {
    const a = Heightmaps.areaOf(terrain.grid);
    const size = terrain.grid.settings.size;
    const middle = (lo: number, hi: number) => {
      const c = Math.min(Math.floor((lo + hi) / 2 / size), Math.ceil(hi / size) - 1);
      return -(c + 0.5) * size;
    };
    return { x: middle(a.x0, a.x1), z: middle(a.z0, a.z1) };
  }

  /**
   * Places a new terrain entity into the scene, either centered if no other terrains exist,
   * or adjacent to the existing terrains while matching the height of the neighbour it touches.
   *
   * @param entity The SceneEntity representing the new terrain.
   * @param objects An array of all existing scene entities.
   */
  static placeNew(entity: SceneEntity, objects: SceneEntity[]): void {
    const terrain = entity.getBehaviour(TerrainBehaviour);
    if (!terrain) return;
    const others = TerrainPlacement.others(objects, terrain);
    if (!others.length) {
      const c = TerrainPlacement.centred(terrain);
      entity.transform.setLocalPosition(c.x, entity.transform.localPosition[1], c.z);
      entity.transform.updateMatrices();
      return;
    }
    const own = TerrainPlacement.footprint(terrain, { x: 0, z: 0 });
    const spot = TerrainPlacement.beside(own, others.map((t) => TerrainPlacement.footprint(t)));
    const y = others[spot.beside].transform.worldPosition[1];
    entity.transform.setLocalPosition(spot.x, y, spot.z);
    entity.transform.updateMatrices();
    TerrainStitcher.stitch(terrain, others, false);
  }

  /**
   * Adjusts a proposed position so that the terrain's edges align with the edges of
   * nearby terrains within a specified tolerance threshold.
   *
   * @param own The footprint of the terrain being moved.
   * @param pos The proposed world position {x, z}.
   * @param others An array of footprints of the surrounding terrains.
   * @param threshold The maximum distance allowed for snapping to occur.
   * @returns An object containing the snapped {x, z} position and a boolean indicating if any snapping occurred.
   */
  static snap(
    own: Footprint,
    pos: { x: number; z: number },
    others: Footprint[],
    threshold: number,
  ): { x: number; z: number; snapped: boolean } {
    const axis = (lo: number, hi: number, edges: number[]) => {
      let best = 0, bestDist = threshold;
      for (const e of edges) {
        for (const own of [lo, hi]) {
          const d = e - own;
          if (Math.abs(d) < bestDist) { bestDist = Math.abs(d); best = d; }
        }
      }
      return bestDist < threshold ? best : null;
    };
    const near = (o: Footprint) =>
      // Only boxes the moving one touches or nearly touches.
      pos.x + own.x0 < o.x1 + threshold && pos.x + own.x1 > o.x0 - threshold &&
      pos.z + own.z0 < o.z1 + threshold && pos.z + own.z1 > o.z0 - threshold;
    const close = others.filter(near);
    const dx = axis(pos.x + own.x0, pos.x + own.x1, close.flatMap((o) => [o.x0, o.x1]));
    const dz = axis(pos.z + own.z0, pos.z + own.z1, close.flatMap((o) => [o.z0, o.z1]));
    return { x: pos.x + (dx ?? 0), z: pos.z + (dz ?? 0), snapped: dx !== null || dz !== null };
  }
}
