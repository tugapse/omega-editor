import { TextureNoise } from '@editor/props/textures/texture-noise';

/** A copy of the prop: where it stands and its size (in its units), and its turn. */
export interface PreviewCopy {
  place: [number, number, number, number];
  turn: number;
}

/** How far a field goes from its middle (m), and its tufts a square metre. */
export interface FieldShape {
  reach: number;
  density: number;
}

/** Tufts a square metre: what new terrains have. */
const DENSITY = 8;
/** How far a field goes from its middle: this much, and more under tall grass (m). */
const REACH = 0.7, PER_HEIGHT = 1.4;

/** A round bit of field to see a grass in, as a terrain grows it. */
export class PreviewField {
  /** The one a grass of this height (m) is seen in. */
  static of(height: number): FieldShape {
    return { reach: REACH + height * PER_HEIGHT, density: DENSITY };
  }

  /**
   * Its tufts.
   * @param metres Of one unit of the prop.
   */
  static copies({ reach, density }: FieldShape, metres: number): PreviewCopy[] {
    const cell = 1 / Math.sqrt(density), n = Math.ceil(reach / cell), out: PreviewCopy[] = [], roll = (i: number, j: number, k: number) => TextureNoise.hash(i + 100, j + 100, k);
    for (let j = -n; j < n; j++) {
      for (let i = -n; i < n; i++) {
        const x = (i + roll(i, j, 1)) * cell, z = (j + roll(i, j, 2)) * cell;
        if (Math.hypot(x, z) <= reach) out.push({ place: [x / metres, 0, z / metres, 0.8 + 0.4 * roll(i, j, 3)], turn: roll(i, j, 4) * Math.PI * 2 });
      }
    }
    return out;
  }
}
