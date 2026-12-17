/**
 * The sliders of each kind of shape. Values are kept relative (see
 * layer-types.ts) and shown in metres, percent or degrees.
 */
import { ShapeKind } from '@editor/terrain/relief/layers/layer-types';

/** How a relative value is shown: metres of the larger side, of the width or depth; percent; degrees; a plain number. */
export type ShapeUnit = 'len' | 'x' | 'z' | 'pct' | 'deg' | 'n';

/** One slider of a shape. */
export interface ShapeField {
  key: string;
  /** Key of the label in the terrain inspector catalog. */
  labelKey: string;
  unit: ShapeUnit;
  min: number;
  max: number;
  step: number;
}

const f = (key: string, unit: ShapeUnit, min: number, max: number, step = 0.001): ShapeField =>
  ({ key, labelKey: `label.shape_${key.replace(/[A-Z]/g, (c) => '_' + c.toLowerCase())}`, unit, min, max, step });

/** The sliders of each kind (the band's edge and the seed have their own controls). */
export const SHAPE_FIELDS: Record<ShapeKind, ShapeField[]> = {
  whole: [],
  band: [
    f('full', 'len', 0, 0.6), f('reach', 'len', 0, 0.9),
    f('from', 'pct', 0, 1, 0.01), f('to', 'pct', 0, 1, 0.01), f('fade', 'pct', 0, 0.5, 0.01),
    f('wobble', 'len', 0, 0.2), f('wobbleScale', 'len', 0.01, 0.5),
  ],
  blob: [
    f('x', 'x', 0, 1), f('z', 'z', 0, 1), f('radius', 'len', 0.005, 0.5), f('edge', 'len', 0, 0.5),
    f('aspect', 'pct', 0.1, 1, 0.01), f('rotation', 'deg', -180, 180, 1), f('roughness', 'pct', 0, 0.6, 0.01),
  ],
  path: [f('width', 'len', 0, 0.06, 0.0005), f('edge', 'len', 0, 0.12, 0.0005), f('wobble', 'len', 0, 0.03, 0.0005)],
  painted: [],
};

/** A shape's sliders and how their values are shown. */
export class ShapeFields {
  /**
   * A relative value as shown.
   * @param unit Its unit.
   * @param v The relative value.
   * @param size Metres of the larger side, the width and the depth.
   * @returns The text.
   */
  static format(unit: ShapeUnit, v: number, size: { len: number; x: number; z: number }): string {
    switch (unit) {
      case 'len': case 'x': case 'z': return `${(v * size[unit]).toFixed(v * size[unit] < 10 ? 1 : 0)} m`;
      case 'pct': return `${(v * 100).toFixed(0)}%`;
      case 'deg': return `${v.toFixed(0)}°`;
      case 'n': return String(v);
    }
  }
}

