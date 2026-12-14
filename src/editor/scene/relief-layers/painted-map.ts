/**
 * Brush strokes on a painted shape's weight map: a square map of bytes over
 * the whole terrain (0 nowhere, 255 fully), in relative coordinates.
 */
import { smoothstep } from './layer-shapes';

/** A stroke of the brush, in relative coordinates. */
export interface MapStroke {
  u: number;
  v: number;
  /** Brush radius over the terrain's width and depth (they differ on a non-square terrain). */
  ru: number;
  rv: number;
  /** 0 soft to 1 hard. */
  hardness: number;
  /** 0–1 per stroke: how far each sample moves toward full (or empty). */
  rate: number;
  erase: boolean;
}

/**
 * Paints a stroke into a map.
 * @param map The map (changed in place).
 * @param size Its side.
 * @param s The stroke.
 * @returns Whether a sample changed.
 */
export function paintMap(map: Uint8Array, size: number, s: MapStroke): boolean {
  const n = size - 1;
  const i0 = Math.max(0, Math.floor((s.u - s.ru) * n)), i1 = Math.min(n, Math.ceil((s.u + s.ru) * n));
  const j0 = Math.max(0, Math.floor((s.v - s.rv) * n)), j1 = Math.min(n, Math.ceil((s.v + s.rv) * n));
  const inner = Math.min(Math.max(s.hardness, 0), 0.99);
  let changed = false;
  for (let j = j0; j <= j1; j++) {
    for (let i = i0; i <= i1; i++) {
      const d = Math.hypot((i / n - s.u) / Math.max(s.ru, 1e-6), (j / n - s.v) / Math.max(s.rv, 1e-6));
      if (d >= 1) continue;
      const w = smoothstep(1, inner, d) * s.rate;
      const k = j * size + i, old = map[k];
      const next = Math.round(s.erase ? old * (1 - w) : old + (255 - old) * w);
      const moved = next === old && w > 0 ? (s.erase ? Math.max(old - 1, 0) : Math.min(old + 1, 255)) : next;
      if (moved !== old) { map[k] = moved; changed = true; }
    }
  }
  return changed;
}
