/**
 * Small pure helpers of the tree generator: a seeded random source, curves
 * and 3D vectors as plain tuples.
 */
import { TreeCurve } from '../../prop-types';

export type V3 = [number, number, number];

/**
 * A seeded random source (mulberry32): the same seed gives the same tree.
 * @param seed The seed.
 * @returns A function giving 0…1.
 */
export function random(seed: number): () => number {
  let a = (seed | 0) ^ 0x9e3779b9;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * A curve's value at x (straight lines between its points, flat past its ends).
 * @param curve The points, x rising.
 * @param x 0…1.
 */
export function curveAt(curve: TreeCurve, x: number): number {
  if (!curve.length) return 1;
  if (x <= curve[0][0]) return curve[0][1];
  for (let i = 1; i < curve.length; i++) {
    const [x1, y1] = curve[i];
    if (x <= x1) {
      const [x0, y0] = curve[i - 1];
      return x1 > x0 ? y0 + ((x - x0) / (x1 - x0)) * (y1 - y0) : y1;
    }
  }
  return curve[curve.length - 1][1];
}

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const length = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
export const normalize = (a: V3): V3 => {
  const l = length(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
export const lerp = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/**
 * Two unit vectors at right angles to `t` and to each other.
 * @param t A unit direction.
 */
export function basis(t: V3): [V3, V3] {
  const up: V3 = Math.abs(t[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0];
  const u = normalize(cross(up, t));
  return [u, cross(t, u)];
}

/**
 * Turns `v` about the unit axis `k` by `angle` radians (Rodrigues).
 */
export function rotate(v: V3, k: V3, angle: number): V3 {
  const c = Math.cos(angle), s = Math.sin(angle);
  return add(add(scale(v, c), scale(cross(k, v), s)), scale(k, dot(k, v) * (1 - c)));
}
