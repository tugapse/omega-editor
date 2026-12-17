/**
 * The viewport gizmo of a shape, in relative coordinates: the handles it
 * shows, what dragging each does, and the lines that outline the shape.
 * Pure: the editor projects these onto the ground and draws them.
 */
import { BandShape, BlobShape, LayerShape } from './layer-types';
import { ShapeFrame, ShapeWeights } from './shape-weights';
import { ShapeNoise } from './shape-noise';

/** What a handle changes. */
export type HandleRole = 'center' | 'radius' | 'edge' | 'aspect' | 'full' | 'reach' | 'point';

/** A handle at a relative point (u across, v deep). */
export interface ShapeHandle {
  id: string;
  role: HandleRole;
  u: number;
  v: number;
}

const SQUARE: ShapeFrame = { sx: 1, sz: 1 };
/** The handles and outline of a shape, and what dragging does to it. */
export class ShapeHandles {
  /**
   * The handles of a shape.
   * @param shape The shape.
   * @param frame The terrain's proportions.
   * @returns Its handles (none for whole and painted shapes).
   */
  static of(shape: LayerShape, frame: ShapeFrame = SQUARE): ShapeHandle[] {
    const h = (id: string, role: HandleRole, [u, v]: [number, number]): ShapeHandle => ({ id, role, u, v });
    switch (shape.kind) {
      case 'blob': return [
        h('center', 'center', [shape.x, shape.z]),
        h('radius', 'radius', ShapeHandles.fromBlob(shape, shape.rotation, shape.radius, frame)),
        h('edge', 'edge', ShapeHandles.fromBlob(shape, shape.rotation, Math.max(shape.radius - shape.edge, 0), frame)),
        h('aspect', 'aspect', ShapeHandles.fromBlob(shape, shape.rotation + 90, shape.radius * shape.aspect, frame)),
      ];
      case 'band': return [h('full', 'full', ShapeHandles.fromEdge(shape, shape.full, frame)), h('reach', 'reach', ShapeHandles.fromEdge(shape, shape.reach, frame))];
      case 'path': return shape.points.map((p, k) => h(`p${k}`, 'point', [p[0], p[1]]));
      default: return [];
    }
  }

  /**
   * What dragging a handle to a point does to its shape.
   * @param shape The shape.
   * @param handle The handle's id.
   * @param u Where it is dragged (relative).
   * @param v Where it is dragged (relative).
   * @param frame The terrain's proportions.
   * @returns The change of the shape (empty when the handle is not its own).
   */
  static drag(shape: LayerShape, handle: string, u: number, v: number, frame: ShapeFrame = SQUARE): Partial<LayerShape> {
    u = ShapeHandles.clamp(u, 0, 1);
    v = ShapeHandles.clamp(v, 0, 1);
    if (shape.kind === 'blob') {
      const dx = (u - shape.x) * frame.sx, dz = (v - shape.z) * frame.sz;
      const d = Math.hypot(dx, dz);
      switch (handle) {
        case 'center': return { x: u, z: v };
        case 'radius': return { radius: Math.max(d, 0.002), rotation: Math.round((Math.atan2(dz, dx) * 180) / Math.PI), edge: Math.min(shape.edge, Math.max(d, 0.002)) };
        case 'edge': return { edge: ShapeHandles.clamp(shape.radius - d, 0, shape.radius) };
        case 'aspect': return { aspect: ShapeHandles.clamp(d / Math.max(shape.radius, 1e-6), 0.05, 1) };
      }
    }
    if (shape.kind === 'band' && (handle === 'full' || handle === 'reach')) {
      const [d] = ShapeWeights.edgeFrame(shape.edge, u, v, frame);
      return handle === 'full' ? { full: Math.min(d, shape.reach) } : { reach: Math.max(d, shape.full) };
    }
    if (shape.kind === 'path' && handle.startsWith('p')) {
      const k = Number(handle.slice(1));
      if (!Number.isInteger(k) || !shape.points[k]) return {};
      return { points: shape.points.map((p, i) => (i === k ? [u, v] : p)) as [number, number][] };
    }
    return {};
  }

  /**
   * Adds a point to a path where the user double-clicked: between the two
   * points of the nearest segment, or at an end when it is nearer to one.
   * @param points The path's points.
   * @param u Where (relative).
   * @param v Where (relative).
   * @returns The new points.
   */
  static insertPathPoint(points: [number, number][], u: number, v: number): [number, number][] {
    const p: [number, number] = [ShapeHandles.clamp(u, 0, 1), ShapeHandles.clamp(v, 0, 1)];
    if (points.length < 2) return [...points, p];
    let best = 0, bestT = 0, bestD = Infinity;
    for (let k = 0; k + 1 < points.length; k++) {
      const [a, b] = [points[k], points[k + 1]];
      const du = b[0] - a[0], dv = b[1] - a[1], len = du * du + dv * dv;
      const t = len > 0 ? ((p[0] - a[0]) * du + (p[1] - a[1]) * dv) / len : 0;
      const tc = ShapeHandles.clamp(t, 0, 1);
      const d = Math.hypot(p[0] - a[0] - du * tc, p[1] - a[1] - dv * tc);
      if (d < bestD) { bestD = d; best = k; bestT = t; }
    }
    if (best === 0 && bestT <= 0) return [p, ...points];
    if (best === points.length - 2 && bestT >= 1) return [...points, p];
    return [...points.slice(0, best + 1), p, ...points.slice(best + 1)];
  }

  /**
   * The lines that outline a shape: where it ends and where it is full.
   * @param shape The shape.
   * @param frame The terrain's proportions.
   * @param steps Points along a closed outline.
   * @returns The lines.
   */
  static outline(shape: LayerShape, frame: ShapeFrame = SQUARE, steps = 72): ShapeLine[] {
    switch (shape.kind) {
      case 'blob': {
        const ring = (inner: boolean): ShapeLine => {
          const pts: [number, number][] = [];
          const a0 = (shape.rotation * Math.PI) / 180;
          for (let k = 0; k <= steps; k++) {
            const t = (k / steps) * Math.PI * 2;
            const along = Math.cos(t), across = Math.sin(t) * shape.aspect;
            // The outline wanders with the shape's noise, measured where the plain ring is.
            const pu = shape.x + (along * Math.cos(a0) - across * Math.sin(a0)) * shape.radius / frame.sx;
            const pv = shape.z + (along * Math.sin(a0) + across * Math.cos(a0)) * shape.radius / frame.sz;
            const r = shape.radius * (1 + (shape.roughness ? ShapeNoise.fbm(pu * frame.sx, pv * frame.sz, shape.seed, shape.radius * 0.6) * shape.roughness : 0));
            const d = Math.max(inner ? r - shape.edge : r, 0);
            pts.push([
              shape.x + (along * Math.cos(a0) - across * Math.sin(a0)) * d / frame.sx,
              shape.z + (along * Math.sin(a0) + across * Math.cos(a0)) * d / frame.sz,
            ]);
          }
          return { points: pts, soft: inner };
        };
        return [ring(false), ring(true)];
      }
      case 'band': {
        const line = (dist: number, soft: boolean): ShapeLine => {
          const pts: [number, number][] = [];
          for (let k = 0; k <= 24; k++) {
            const along = shape.from + ((shape.to - shape.from) * k) / 24;
            const p = ShapeHandles.fromEdge({ ...shape, from: along, to: along }, dist, frame);
            pts.push(p);
          }
          return { points: pts, soft };
        };
        return [line(shape.reach, false), line(shape.full, true)];
      }
      case 'path': return shape.points.length > 1 ? [{ points: shape.points.map((p) => [p[0], p[1]] as [number, number]), soft: false }] : [];
      default: return [];
    }
  }

  /** A point at `dist` along `angle` from a blob's centre, in relative coordinates. */
  private static fromBlob(s: BlobShape, angle: number, dist: number, frame: ShapeFrame): [number, number] {
    const a = (angle * Math.PI) / 180;
    return [s.x + (Math.cos(a) * dist) / frame.sx, s.z + (Math.sin(a) * dist) / frame.sz];
  }

  /** A point at `dist` from a band's edge, in the middle of the part it covers. */
  private static fromEdge(s: BandShape, dist: number, frame: ShapeFrame): [number, number] {
    const along = (s.from + s.to) / 2;
    switch (s.edge) {
      case 'near': return [along, dist / frame.sz];
      case 'far': return [along, 1 - dist / frame.sz];
      case 'left': return [dist / frame.sx, along];
      case 'right': return [1 - dist / frame.sx, along];
    }
  }

  private static clamp(x: number, a: number, b: number) {
    return Math.min(Math.max(x, a), b);
  }
}

/** A line to draw: relative points, and whether it is the soft (inner) border. */
export interface ShapeLine {
  points: [number, number][];
  soft: boolean;
}

