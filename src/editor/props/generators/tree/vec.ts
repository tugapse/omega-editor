import { V3 } from './tree-math';

/** 3D vectors as plain tuples. */
export class Vec {
  static add(a: V3, b: V3): V3 {
    return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  }

  static sub(a: V3, b: V3): V3 {
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  }

  static scale(a: V3, k: number): V3 {
    return [a[0] * k, a[1] * k, a[2] * k];
  }

  static dot(a: V3, b: V3): number {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }

  static cross(a: V3, b: V3): V3 {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }

  static magnitude(a: V3): number {
    return Math.hypot(a[0], a[1], a[2]);
  }

  static normalize(a: V3): V3 {
    const l = Vec.magnitude(a) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  }

  static lerp(a: V3, b: V3, t: number): V3 {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }

  /**
   * Two unit vectors at right angles to `t` and to each other.
   * @param t A unit direction.
   */
  static basis(t: V3): [V3, V3] {
    const up: V3 = Math.abs(t[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0];
    const u = Vec.normalize(Vec.cross(up, t));
    return [u, Vec.cross(t, u)];
  }

  /**
   * Turns `v` about the unit axis `k` by `angle` radians (Rodrigues).
   */
  static rotate(v: V3, k: V3, angle: number): V3 {
    const c = Math.cos(angle), s = Math.sin(angle);
    return Vec.add(Vec.add(Vec.scale(v, c), Vec.scale(Vec.cross(k, v), s)), Vec.scale(k, Vec.dot(k, v) * (1 - c)));
  }
}
