// The relief generator's mask: where "Generate" (and the erosion) acts. It
// holds a weight from 0 to 1 at every vertex of every chunk, painted with a
// brush in terrain space. A chunk that was never painted is all 0. The mask is
// the editor's own: it is not saved with the scene.
import { BrushSettings, TerrainGrid } from 'omega-game-engine';

/** A painted mask over a terrain's chunks. */
export interface ReliefMask {
  /** Vertices a chunk side (the grid's resolution + 1) the weights were made for. */
  side: number;
  /** The chunks' weights, by `cx,cz`, row by row along z (like the heights). */
  chunks: Map<string, Float32Array>;
  /** Whether the weights are read as 1 − weight. */
  inverted: boolean;
}

/**
 * Makes an empty mask for a terrain.
 * @param resolution The terrain's cells a chunk side.
 * @returns The new mask (nothing painted).
 */
export function emptyMask(resolution: number): ReliefMask {
  return { side: resolution + 1, chunks: new Map(), inverted: false };
}

/**
 * The key of a chunk in a mask.
 * @param cx The chunk's x index.
 * @param cz The chunk's z index.
 * @returns The key.
 */
export const maskKey = (cx: number, cz: number): string => `${cx},${cz}`;

/**
 * Whether anything was painted (an inverted empty mask still counts: it is all 1).
 * @param mask The mask.
 * @returns True if some weight is over 0.
 */
export function maskPainted(mask: ReliefMask): boolean {
  for (const w of mask.chunks.values()) if (w.some((v) => v > 0)) return true;
  return false;
}

/**
 * The mask's weight at a vertex of a chunk, as the generator reads it.
 * @param mask The mask.
 * @param cx The chunk's x index.
 * @param cz The chunk's z index.
 * @param k The vertex index in the chunk.
 * @returns The weight (0 to 1).
 */
export function maskAtVertex(mask: ReliefMask, cx: number, cz: number, k: number): number {
  const v = mask.chunks.get(maskKey(cx, cz))?.[k] ?? 0;
  return mask.inverted ? 1 - v : v;
}

/**
 * The mask's weight at a point of terrain space, between its vertices.
 * @param mask The mask.
 * @param grid The grid the mask covers.
 * @param x Terrain-space x.
 * @param z Terrain-space z.
 * @returns The weight (0 to 1); outside the chunks as if unpainted.
 */
export function maskAt(mask: ReliefMask, grid: TerrainGrid, x: number, z: number): number {
  const size = grid.settings.size, n = mask.side - 1;
  const cx = Math.floor(x / size), cz = Math.floor(z / size);
  const w = mask.chunks.get(maskKey(cx, cz));
  let v = 0;
  if (w) {
    const u = Math.min(Math.max((x - cx * size) / size * n, 0), n), t = Math.min(Math.max((z - cz * size) / size * n, 0), n);
    const i0 = Math.min(Math.floor(u), n - 1), j0 = Math.min(Math.floor(t), n - 1);
    const fu = u - i0, ft = t - j0, at = (i: number, j: number) => w[j * mask.side + i];
    const top = at(i0, j0) + (at(i0 + 1, j0) - at(i0, j0)) * fu;
    const bottom = at(i0, j0 + 1) + (at(i0 + 1, j0 + 1) - at(i0, j0 + 1)) * fu;
    v = top + (bottom - top) * ft;
  }
  return mask.inverted ? 1 - v : v;
}

/**
 * The brush's weight at a distance from its centre: 1 inside `hardness` of
 * the radius, easing to 0 at the edge.
 * @param d The distance (m).
 * @param radius The brush radius (m).
 * @param hardness 0 soft all the way to 0.95 nearly a hard edge.
 * @returns The falloff (0 to 1).
 */
export function maskFalloff(d: number, radius: number, hardness: number): number {
  if (d >= radius) return 0;
  const inner = radius * Math.min(Math.max(hardness, 0), 0.95);
  if (d <= inner) return 1;
  const t = (d - inner) / (radius - inner);
  return 1 - t * t * (3 - 2 * t);
}

/**
 * Paints (or erases) the mask under a brush. A stroke fills towards 1 (or 0)
 * at `strength` a fraction of a second, so holding the button covers it.
 * Every vertex is reached by its terrain-space position, so the copies of a
 * shared border vertex get the same weight.
 * @param mask The mask to paint.
 * @param grid The grid the mask covers (its chunks are the ones painted).
 * @param x Brush centre, terrain-space x.
 * @param z Brush centre, terrain-space z.
 * @param brush Radius (m), strength (0 to 1) and hardness.
 * @param dt Seconds since the last frame of the stroke.
 * @param erase True to take weight away.
 * @returns True if a weight changed.
 */
export function paintMask(mask: ReliefMask, grid: TerrainGrid, x: number, z: number, brush: BrushSettings, dt: number, erase = false): boolean {
  const n = mask.side - 1, r = brush.radius;
  // A full brush covers in about a quarter of a second.
  const rate = Math.min(Math.max(brush.strength, 0.01) * dt * 8, 1);
  let changed = false;
  for (const c of grid.all()) {
    if (x + r < c.originX || x - r > c.originX + c.size || z + r < c.originZ || z - r > c.originZ + c.size) continue;
    const key = maskKey(c.cx, c.cz);
    let w = mask.chunks.get(key);
    if (!w) {
      // Erasing an unpainted chunk changes nothing (unless the mask is read inverted).
      if (erase === !mask.inverted) continue;
      w = new Float32Array(mask.side * mask.side);
      mask.chunks.set(key, w);
    }
    const sp = c.spacing;
    const i0 = Math.max(Math.floor((x - r - c.originX) / sp), 0), i1 = Math.min(Math.ceil((x + r - c.originX) / sp), n);
    const j0 = Math.max(Math.floor((z - r - c.originZ) / sp), 0), j1 = Math.min(Math.ceil((z + r - c.originZ) / sp), n);
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const f = maskFalloff(Math.hypot(c.originX + i * sp - x, c.originZ + j * sp - z), r, brush.hardness);
        if (f <= 0) continue;
        const k = j * mask.side + i;
        // Painting means "towards the generator acting", whichever way the mask is read.
        const up = erase === mask.inverted;
        const before = w[k];
        w[k] = up ? before + (1 - before) * rate * f : before - before * rate * f;
        changed ||= w[k] !== before;
      }
    }
  }
  return changed;
}

/**
 * Reads the mask the other way round: painted becomes unpainted.
 * @param mask The mask.
 */
export function invertMask(mask: ReliefMask): void {
  mask.inverted = !mask.inverted;
}

/**
 * Takes all the paint off.
 * @param mask The mask.
 */
export function clearMask(mask: ReliefMask): void {
  mask.chunks.clear();
  mask.inverted = false;
}

/**
 * Makes the mask fit a terrain whose resolution changed (the paint is dropped).
 * @param mask The mask.
 * @param resolution The terrain's cells a chunk side.
 */
export function fitMask(mask: ReliefMask, resolution: number): void {
  const side = resolution + 1;
  if (mask.side === side) return;
  mask.side = side;
  mask.chunks.clear();
}
