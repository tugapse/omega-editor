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

/** A terrain's box on the ground, at its position (rotation is ignored; scale is not). */
export function terrainFootprint(terrain: TerrainBehaviour, at?: { x: number; z: number }): Footprint {
  const a = gridArea(terrain.grid);
  const t = terrain.transform;
  const p = at ?? { x: t.worldPosition[0], z: t.worldPosition[2] };
  const sx = t.localScale[0] || 1, sz = t.localScale[2] || 1;
  return { x0: p.x + a.x0 * sx, z0: p.z + a.z0 * sz, x1: p.x + a.x1 * sx, z1: p.z + a.z1 * sz };
}

/** The terrains in a scene other than `except`. */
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
 * Where a terrain whose box is `own` (relative to its position) goes so it
 * touches the others: east of the one reaching furthest east, its north
 * edges in line. At the origin when there are no others.
 */
export function placeBeside(own: Footprint, others: Footprint[]): { x: number; z: number; beside: number } {
  if (!others.length) return { x: 0, z: 0, beside: -1 };
  let beside = 0;
  others.forEach((o, i) => { if (o.x1 > others[beside].x1) beside = i; });
  const east = others[beside];
  return { x: east.x1 - own.x0, z: east.z0 - own.z0, beside };
}

/**
 * Where a terrain goes so it sits in the middle of the world: the centre of
 * its middle chunk (or, with an even count, the chunk nearest the middle) on
 * the origin.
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
 * Puts a new terrain (not in the scene yet) against the scene's terrains, at
 * the height of the one it touches, and meets their ground at the edge. The
 * first terrain goes in the middle of the world (centredPosition).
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
 * Moves a position so the box's edges meet the others' edges when they are
 * within `threshold` (each axis on its own): side to side (x1 on x0) and in
 * line (x0 on x0). The axes that did not snap keep their value.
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

/** How far from a shared edge the ground is bent (m). */
export function stitchDistance(terrain: TerrainBehaviour): number {
  return Math.min(32, terrain.settings.size / 4);
}

/**
 * Bends a terrain's ground within `blend` metres of its neighbours so it
 * meets their heights at the shared edges (smoothly fading further in).
 * Returns whether anything changed. Undone as one step when `undoable`.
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
