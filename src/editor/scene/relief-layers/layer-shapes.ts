/**
 * Where a shape acts: its weight, 0 to 1, at a point of the terrain in
 * relative coordinates (see layer-types.ts). Pure and deterministic: the same
 * recipe gives the same ground.
 */
import { BandShape, BlobShape, LayerShape, PaintedShape, PathShape, TerrainEdge } from './layer-types';

/** Weight at a relative point (u across, v deep, each 0–1). */
export type Weight = (u: number, v: number) => number;

/**
 * The terrain's sides over its larger side (1 and 1 when square). Lengths of
 * shapes are fractions of the larger side, so shapes are worked out in a
 * square frame where the terrain spans sx × sz.
 */
export interface ShapeFrame {
  sx: number;
  sz: number;
}

const SQUARE: ShapeFrame = { sx: 1, sz: 1 };

/** Arrays a recipe keeps in its binary, by name (painted shapes read theirs). */
export type ShapeBlobs = Record<string, Float32Array | Uint8Array>;

// ---- Noise ----

const hash = (i: number, j: number, s: number): number => {
  const v = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};

/**
 * Smooth value noise.
 * @returns -1 to 1.
 */
export function valueNoise(x: number, z: number, s: number): number {
  const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j;
  const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = hash(i, j, s), b = hash(i + 1, j, s), c = hash(i, j + 1, s), d = hash(i + 1, j + 1, s);
  return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1;
}

/**
 * Two octaves of value noise with waves about `scale` across.
 * @returns About -1 to 1.
 */
export function fbm(x: number, z: number, s: number, scale: number): number {
  const k = 1 / Math.max(scale, 1e-6);
  return valueNoise(x * k, z * k, s) * 0.65 + valueNoise(x * k * 2.1, z * k * 2.1, s + 9) * 0.35;
}

/**
 * Hermite step from 0 at `a` to 1 at `b` (either order).
 * @returns 0 to 1.
 */
export function smoothstep(a: number, b: number, x: number): number {
  if (a === b) return x < a ? 0 : 1;
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
}

// ---- Shapes ----

/**
 * Distance from a point to the given edge, and the position along that edge.
 * @returns [distance from the edge, position along it], both 0–1.
 */
export function edgeFrame(edge: TerrainEdge, u: number, v: number, frame: ShapeFrame = SQUARE): [number, number] {
  switch (edge) {
    case 'near': return [v * frame.sz, u];
    case 'far': return [(1 - v) * frame.sz, u];
    case 'left': return [u * frame.sx, v];
    case 'right': return [(1 - u) * frame.sx, v];
  }
}

function bandWeight(s: BandShape, frame: ShapeFrame): Weight {
  return (u, v) => {
    const [d, along] = edgeFrame(s.edge, u, v, frame);
    const wob = s.wobble ? fbm(u * frame.sx, v * frame.sz, s.seed, s.wobbleScale) * s.wobble : 0;
    const across = smoothstep(s.reach, s.full, d + wob);
    if (across <= 0) return 0;
    const fade = Math.max(s.fade, 1e-6);
    const span = s.from <= 0 && s.to >= 1 ? 1
      : Math.min(s.from <= 0 ? 1 : smoothstep(s.from - fade, s.from, along), s.to >= 1 ? 1 : smoothstep(s.to + fade, s.to, along));
    return across * span;
  };
}

function blobWeight(s: BlobShape, frame: ShapeFrame): Weight {
  const a = (s.rotation * Math.PI) / 180, cos = Math.cos(a), sin = Math.sin(a);
  const aspect = Math.max(s.aspect, 0.05);
  const cx = s.x * frame.sx, cz = s.z * frame.sz;
  return (u0, v0) => {
    const u = u0 * frame.sx, v = v0 * frame.sz;
    const dx = u - cx, dz = v - cz;
    const along = dx * cos + dz * sin, across = (-dx * sin + dz * cos) / aspect;
    const d = Math.hypot(along, across);
    const r = s.radius * (1 + (s.roughness ? fbm(u, v, s.seed, s.radius * 0.6) * s.roughness : 0));
    return smoothstep(r, r - Math.max(s.edge, 1e-6), d);
  };
}

/**
 * Distance from a point to a segment.
 * @returns The distance.
 */
export function segmentDistance(u: number, v: number, a: [number, number], b: [number, number]): number {
  const du = b[0] - a[0], dv = b[1] - a[1];
  const len = du * du + dv * dv;
  const t = len > 0 ? Math.min(Math.max(((u - a[0]) * du + (v - a[1]) * dv) / len, 0), 1) : 0;
  return Math.hypot(u - a[0] - du * t, v - a[1] - dv * t);
}

function pathWeight(s: PathShape, frame: ShapeFrame): Weight {
  const pts = s.points.map(([x, z]) => [x * frame.sx, z * frame.sz] as [number, number]);
  return (u0, v0) => {
    if (pts.length === 0) return 0;
    const u = u0 * frame.sx, v = v0 * frame.sz;
    let d = pts.length === 1 ? Math.hypot(u - pts[0][0], v - pts[0][1]) : Infinity;
    for (let k = 0; k + 1 < pts.length; k++) d = Math.min(d, segmentDistance(u, v, pts[k], pts[k + 1]));
    const w = s.width + (s.wobble ? fbm(u, v, s.seed, Math.max(s.width * 6, 0.02)) * s.wobble : 0);
    return 1 - smoothstep(w, w + Math.max(s.edge, 1e-6), d);
  };
}

function paintedWeight(s: PaintedShape, blobs: ShapeBlobs): Weight {
  const map = blobs[s.blob];
  if (!map || map.length < s.size * s.size || s.size < 2) return () => 0;
  const n = s.size - 1, scale = map instanceof Uint8Array ? 1 / 255 : 1;
  return (u, v) => {
    const x = Math.min(Math.max(u, 0), 1) * n, z = Math.min(Math.max(v, 0), 1) * n;
    const i = Math.min(Math.floor(x), n - 1), j = Math.min(Math.floor(z), n - 1), fx = x - i, fz = z - j;
    const at = (a: number, b: number) => map[b * s.size + a] * scale;
    const top = at(i, j) + (at(i + 1, j) - at(i, j)) * fx;
    const bottom = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * fx;
    return top + (bottom - top) * fz;
  };
}

/**
 * The weight function of one shape.
 * @param shape The shape.
 * @param blobs The recipe's arrays, for painted shapes.
 * @param frame The terrain's proportions (square by default).
 * @returns Its weight at relative points.
 */
export function shapeWeight(shape: LayerShape, blobs: ShapeBlobs = {}, frame: ShapeFrame = SQUARE): Weight {
  switch (shape.kind) {
    case 'whole': return () => 1;
    case 'band': return bandWeight(shape, frame);
    case 'blob': return blobWeight(shape, frame);
    case 'path': return pathWeight(shape, frame);
    case 'painted': return paintedWeight(shape, blobs);
  }
}

/**
 * Where a set of shapes acts: the strongest of them at each point.
 * @param shapes The shapes; none: nowhere.
 * @param blobs The recipe's arrays.
 * @param frame The terrain's proportions.
 * @returns The weight function.
 */
export function shapesWeight(shapes: LayerShape[], blobs: ShapeBlobs = {}, frame: ShapeFrame = SQUARE): Weight {
  const fns = shapes.map((s) => shapeWeight(s, blobs, frame));
  if (fns.length === 0) return () => 0;
  if (fns.length === 1) return fns[0];
  return (u, v) => {
    let w = 0;
    for (const f of fns) {
      w = Math.max(w, f(u, v));
      if (w >= 1) return 1;
    }
    return w;
  };
}
