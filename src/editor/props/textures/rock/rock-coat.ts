/** What a rock has gathered over its stone: dust in the cracks, lichen, moss on what faces the sky, and earth at its foot. */
import { RockNoise } from '../../generators/rock/rock-noise';
import { RockPoint } from '../../generators/rock/rock-surface';
import { RockRecipe } from '../../prop-types';
import { TextureColor } from '../texture-color';

const { fractal, value, cells } = RockNoise, cell = { edge: 0, id: 0 };
const step = (a: number, b: number, t: number) => { const k = Math.min(Math.max((t - a) / (b - a), 0), 1); return k * k * (3 - 2 * k); };
const PALE = [172, 176, 150], RUSTY = [176, 128, 58];

/** How much of its relief shows through (moss fills it in), and a height of its own. */
export interface Coated {
  moss: number;
}

export class RockCoat {
  private readonly moss: readonly number[];
  private readonly earth: readonly number[];

  constructor(private readonly recipe: RockRecipe, private readonly seed: number) {
    this.moss = TextureColor.parse(recipe.mossColor);
    this.earth = TextureColor.parse(recipe.earthColor);
  }

  /**
   * Paints it over a colour.
   * @param up The y of the surface's normal, and `smoothUp` that of the mesh under it.
   * @param s How fine the pattern is.
   * @returns How much moss there is.
   */
  over(rgb: number[], p: RockPoint, up: number, smoothUp: number, s: number): number {
    const { recipe: r, seed } = this;
    if (r.lichen > 0) {
      // Round patches of two kinds, on what sees the light.
      const wave = value(p.x * 30 * s, p.y * 30 * s, p.z * 30 * s, seed + 21) * 0.13, { edge, id } = cells(p.x * 5.5 * s + wave, p.y * 5.5 * s + wave, p.z * 5.5 * s, seed + 22, cell);
      const where = step(0.75 - r.lichen * 0.65, 1.05 - r.lichen * 0.65, id + fractal(p.x * 1.6 * s, p.y * 1.6 * s, p.z * 1.6 * s, 2, seed + 23) * 0.5) * step(0.12, 0.3, edge + wave) * step(-0.35, 0.25, up);
      const spots = 0.72 + 0.28 * step(-0.2, 0.35, value(p.x * 48 * s, p.y * 48 * s, p.z * 48 * s, seed + 24)), kind = (id * 37.7) % 1 > 0.72 ? RUSTY : PALE;
      RockCoat.blend(rgb, kind, where * spots * 0.62, 0.9 + 0.2 * p.relief);
    }
    let moss = 0;
    if (r.moss > 0) {
      const patch = fractal(p.x * 2.6 * s, p.y * 2.6 * s, p.z * 2.6 * s, 4, seed + 31), from = 1.05 - r.moss * 1.25;
      moss = step(from, from + 0.28, smoothUp * 0.75 + up * 0.25 + patch * 0.55 + p.crack * 0.35 * r.moss);
      const tufts = value(p.x * 120 * s, p.y * 120 * s, p.z * 120 * s, seed + 32), tone = 0.78 + tufts * 0.22 + patch * 0.35;
      RockCoat.blend(rgb, this.moss, moss * 0.95, tone);
    }
    if (r.earth > 0) {
      const high = r.earth * Math.min(r.height * 0.45, 1.4), wave = fractal(p.x * 3 * s, p.y * 3 * s, p.z * 3 * s, 3, seed + 41);
      RockCoat.blend(rgb, this.earth, (1 - step(0, high, p.y - wave * high * 0.55)) * 0.7, 0.9 + wave * 0.25);
    }
    return moss;
  }

  private static blend(rgb: number[], over: readonly number[], amount: number, light: number): void {
    if (amount > 0) for (let c = 0; c < 3; c++) rgb[c] += (over[c] * light - rgb[c]) * amount;
  }
}
