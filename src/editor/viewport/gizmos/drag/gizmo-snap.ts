import { vec3 } from 'gl-matrix';

/** The steps of the gizmos while Ctrl is held. */
export interface SnapSettings {
  /** The size of the grid that entities move on (m). */
  move: number;
  /** Degrees. */
  rotate: number;
  /** A percentage of the size the entity had. */
  scale: number;
}

export const DEFAULT_SNAP: SnapSettings = { move: 1, rotate: 15, scale: 10 };

/** The smallest and biggest value of each step. */
export const SNAP_LIMITS: Record<keyof SnapSettings, { min: number; max: number }> = {
  move: { min: 0.01, max: 1000 },
  rotate: { min: 0.1, max: 180 },
  scale: { min: 1, max: 1000 },
};

/** An axis this close to one of the world's follows the world's grid. */
const ALIGNED = 0.9999;

/** Puts what a gizmo drag gives on steps. */
export class GizmoSnap {
  constructor(private readonly steps: Readonly<SnapSettings>) {}

  /**
   * Settings that can be used: what is missing or is not a number takes its default.
   * @param settings The settings as they were saved or typed.
   * @returns New settings, within the limits.
   */
  static clean(settings: Partial<Record<keyof SnapSettings, unknown>> | null | undefined): SnapSettings {
    const read = (key: keyof SnapSettings): number => {
      const value = settings?.[key];
      if (typeof value !== 'number' || !Number.isFinite(value)) return DEFAULT_SNAP[key];
      return Math.min(Math.max(value, SNAP_LIMITS[key].min), SNAP_LIMITS[key].max);
    };
    return { move: read('move'), rotate: read('rotate'), scale: read('scale') };
  }

  /**
   * A position on the grid. Along the world's axes it is the world's grid, so
   * entities line up with each other; along others, whole steps from the start.
   * The axes that are not dragged keep their place.
   * @param position Where the drag goes.
   * @param start Where it started.
   * @param axes The unit axes it moves along.
   * @returns A new position.
   */
  position(position: vec3, start: vec3, axes: readonly vec3[]): vec3 {
    const moved = vec3.sub(vec3.create(), position, start);
    const result = vec3.clone(start);
    for (const axis of axes) {
      const aligned = [...axis].some((v) => Math.abs(v) > ALIGNED);
      const from = aligned ? vec3.dot(start, axis) : 0;
      const to = GizmoSnap.round(from + vec3.dot(moved, axis), this.steps.move);
      vec3.scaleAndAdd(result, result, axis, to - from);
    }
    return result;
  }

  /**
   * @param radians The angle turned since the drag started.
   * @returns The nearest whole step, in radians.
   */
  angle(radians: number): number {
    return GizmoSnap.round(radians, (this.steps.rotate * Math.PI) / 180);
  }

  /**
   * @param factor How many times the size the entity had.
   * @returns The nearest whole step, never zero.
   */
  factor(factor: number): number {
    const step = this.steps.scale / 100;
    // Steps count from the size it had, so that size is always one of them.
    const snapped = 1 + GizmoSnap.round(factor - 1, step);
    return snapped > 1e-6 ? snapped : Math.min(step, 1);
  }

  private static round(value: number, step: number): number {
    return Math.round(value / step) * step;
  }
}
