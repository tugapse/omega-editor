// Terrains side by side: a new terrain is placed against the others, a
// terrain dragged with the gizmo snaps to their edges, and its ground is bent
// near a shared edge to meet the neighbour's heights there.
import { gridArea, SceneEntity, TerrainBehaviour } from 'omega-game-engine';

/** A box on the ground (world x, z). */
export interface Footprint {
  x0: number;
  z0: number;
  x1: number;
  z1: number;
}

/**
 * Calculates the bounding box footprint of a terrain on the ground plane.
 *
 * @param terrain The terrain behaviour instance.
 * @param at Optional world position to use as the reference point (defaults to terrain's world position).
 * @returns The Footprint defining the terrain's area on the ground.
 */
export function terrainFootprint(terrain: TerrainBehaviour, at?: { x: number; z: number }): Footprint {
  const a = gridArea(terrain.grid);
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
export function otherTerrains(objects: SceneEntity[], except?: TerrainBehaviour): TerrainBehaviour[] {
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
export function placeBeside(own: Footprint, others: Footprint[]): { x: number; z: number; beside: number } {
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
export function centredPosition(terrain: TerrainBehaviour): { x: number; z: number } {
  const a = gridArea(terrain.grid);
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
export function placeNewTerrain(entity: SceneEntity, objects: SceneEntity[]): void {
  const terrain = entity.getBehaviour(TerrainBehaviour);
  if (!terrain) return;
  const others = otherTerrains(objects, terrain);
  if (!others.length) {
    const c = centredPosition(terrain);
    entity.transform.setLocalPosition(c.x, entity.transform.localPosition[1], c.z);
    entity.transform.updateMatrices();
    return;
  }
  const own = terrainFootprint(terrain, { x: 0, z: 0 });
  const spot = placeBeside(own, others.map((t) => terrainFootprint(t)));
  const y = others[spot.beside].transform.worldPosition[1];
  entity.transform.setLocalPosition(spot.x, y, spot.z);
  entity.transform.updateMatrices();
  stitchTerrain(terrain, others, false);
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
export function snapPosition(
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

/**
 * Determines the maximum distance (in meters) over which terrain height blending should occur.
 * This is capped at 32 meters or one-quarter of the terrain's size, whichever is smaller.
 *
 * @param terrain The terrain behaviour instance.
 * @returns The blending distance.
 */
export function stitchDistance(terrain: TerrainBehaviour): number {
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
export function stitchTerrain(terrain: TerrainBehaviour, neighbours: TerrainBehaviour[], undoable = true): boolean {
  const blend = stitchDistance(terrain);
  const own = terrainFootprint(terrain);
  const boxes = neighbours
    .map((t) => ({ t, box: terrainFootprint(t) }))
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