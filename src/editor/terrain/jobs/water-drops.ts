// Water drops on a height box: the engine's droplet erosion (`erode`, with
// its EROSION constants) run on a box read once, so a job can run its drops a
// batch at a time without copying the heights around each batch.
import { EROSION, TerrainBrush } from 'omega-game-engine';
import { HeightBox } from './height-box';

/**
 * The vertices within EROSION.radius of a drop, with their weights (summing to 1), as the engine's.
 */
const KERNEL: [number, number, number][] = (() => {
  const out: [number, number, number][] = [];
  const r = EROSION.radius, n = Math.ceil(r);
  let sum = 0;
  for (let dj = -n; dj <= n + 1; dj++) for (let di = -n; di <= n + 1; di++) {
    const w = Math.max(0, 1 - Math.hypot(di - 0.5, dj - 0.5) / r);
    if (w > 0) { out.push([di, dj, w]); sum += w; }
  }
  return out.map(([di, dj, w]) => [di, dj, w / sum] as [number, number, number]);
})();

/** Where drops start and how far they run, in global vertex units. */
export interface DropArea {
  /** Centre. */
  cx: number;
  cz: number;
  /** Radius drops start within. */
  radius: number;
  /** How far from the centre a drop may run. */
  reach: number;
  hardness: number;
  /** How much each drop takes and leaves (0 to 2). */
  strength: number;
}

/** Runs drops of water over a height box. */
export class WaterDrops {
  /**
   * Runs drops of water over a box: each starts inside the area, runs downhill
   * taking earth where it speeds up and leaving it where it slows down.
   * @param box The heights (changed in place).
   * @param area Where the drops start and how far they run.
   * @param drops How many.
   * @param random 0 to 1 (seeded, so a job can resume it batch after batch).
   * @param spacing Metres between vertices (the slopes are in metres).
   */
  static run(box: HeightBox, area: DropArea, drops: number, random: () => number, spacing: number): void {
    const E = EROSION;
    const { heights: hs, has, W, H, gi0, gj0 } = box;
    const get = (i: number, j: number): number | undefined => {
      const li = i - gi0, lj = j - gj0;
      return li < 0 || lj < 0 || li >= W || lj >= H || !has[lj * W + li] ? undefined : hs[lj * W + li];
    };
    const add = (i: number, j: number, amount: number): void => {
      const li = i - gi0, lj = j - gj0;
      if (li < 0 || lj < 0 || li >= W || lj >= H || !has[lj * W + li]) return;
      hs[lj * W + li] += amount;
    };
    const here = { ix: 0, iz: 0, fx: 0, fz: 0, h: 0, gx: 0, gz: 0 };
    const sample = (px: number, pz: number, out: typeof here): boolean => {
      const ix = Math.floor(px), iz = Math.floor(pz);
      const h00 = get(ix, iz), h10 = get(ix + 1, iz), h01 = get(ix, iz + 1), h11 = get(ix + 1, iz + 1);
      if (h00 === undefined || h10 === undefined || h01 === undefined || h11 === undefined) return false;
      const fx = px - ix, fz = pz - iz;
      out.ix = ix; out.iz = iz; out.fx = fx; out.fz = fz;
      out.h = h00 * (1 - fx) * (1 - fz) + h10 * fx * (1 - fz) + h01 * (1 - fx) * fz + h11 * fx * fz;
      out.gx = ((h10 - h00) * (1 - fz) + (h11 - h01) * fz) / spacing;
      out.gz = ((h01 - h00) * (1 - fx) + (h11 - h10) * fx) / spacing;
      return true;
    };
    const next = { ...here };
    const { cx, cz, radius: rv, reach } = area;
    for (let d = 0; d < drops; d++) {
      // A start inside the area, more often where its weight is high.
      let px = 0, pz = 0, ok = false;
      for (let tries = 0; tries < 8 && !ok; tries++) {
        const a = random() * Math.PI * 2, m = Math.sqrt(random()) * rv;
        px = cx + Math.cos(a) * m;
        pz = cz + Math.sin(a) * m;
        ok = random() < TerrainBrush.falloff(m / rv, area.hardness);
      }
      if (!ok) continue;
      let dx = 0, dz = 0, speed = 1, water = 1, sediment = 0;
      for (let step = 0; step < E.steps; step++) {
        if (!sample(px, pz, here)) break;
        dx = dx * E.inertia - here.gx * (1 - E.inertia);
        dz = dz * E.inertia - here.gz * (1 - E.inertia);
        const len = Math.hypot(dx, dz);
        if (len < 1e-6) break;
        dx /= len; dz /= len;
        const nx = px + dx, nz = pz + dz;
        if (Math.hypot(nx - cx, nz - cz) > reach) break;
        if (!sample(nx, nz, next)) break;
        const dh = next.h - here.h;
        const capacity = Math.max(-dh * speed * water * E.capacity, E.minCapacity);
        if (sediment > capacity || dh > 0) {
          const amount = Math.min(dh > 0 ? Math.min(dh, sediment) : (sediment - capacity) * E.deposit, E.maxChange);
          sediment -= amount;
          const a = amount * area.strength;
          add(here.ix, here.iz, a * (1 - here.fx) * (1 - here.fz));
          add(here.ix + 1, here.iz, a * here.fx * (1 - here.fz));
          add(here.ix, here.iz + 1, a * (1 - here.fx) * here.fz);
          add(here.ix + 1, here.iz + 1, a * here.fx * here.fz);
        } else {
          const amount = Math.min((capacity - sediment) * E.erode, -dh, E.maxChange);
          sediment += amount;
          const a = amount * area.strength;
          for (const [di, dj, w] of KERNEL) add(here.ix + di, here.iz + dj, -a * w);
        }
        speed = Math.sqrt(Math.max(0, speed * speed - dh * E.gravity));
        water *= 1 - E.evaporate;
        px = nx; pz = nz;
      }
    }
  }
}

