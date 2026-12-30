/** The stone itself: how light it is, and the tones its colour turns to, at a place in space. */
import { StoneKind } from '../../prop-types';
import { RockNoise } from '../../generators/rock/rock-noise';
import { RockPoint } from '../../generators/rock/rock-surface';

type Rgb = [number, number, number];

/** From the dark colour (0) to the stone's own (1) and over it, and what the colour is multiplied by. */
export interface StoneTone {
  light: number;
  tint: Rgb;
}

const { fractal, value, cells } = RockNoise, cell = { edge: 0, id: 0 };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const warm = (t: number, out: StoneTone, amount: number): void => { out.tint = [1 + t * amount, 1 + t * amount * 0.25, 1 - t * amount]; };

/** x, y and z in metres; `s` how fine the pattern is (1: as for a rock a metre wide). */
type Paint = (p: RockPoint, s: number, seed: number, out: StoneTone) => void;

/** Crystals of three tones, close together, over soft stains. */
const granite: Paint = (p, s, seed, out) => {
  const a = cells(p.x * 95 * s, p.y * 95 * s, p.z * 95 * s, seed, cell).id, stain = fractal(p.x * 2.1 * s, p.y * 2.1 * s, p.z * 2.1 * s, 3, seed + 5);
  const crystal = a < 0.18 ? -0.42 : a > 0.8 ? 0.26 : (a - 0.5) * 0.22;
  out.light = 0.8 + stain * 0.3 + crystal * 0.6 + p.relief * 0.18;
  warm(stain * 0.6 + (a > 0.55 && a < 0.72 ? 0.6 : 0), out, 0.07);
};

/** Bands of sand, each its own tone, that follow the layers. */
const sandstone: Paint = (p, s, seed, out) => {
  const bend = fractal(p.x * 1.1 * s, p.y * 1.4 * s, p.z * 1.1 * s, 2, seed) * 0.22, band = value(3, (p.y * s + bend) * 9, 7, seed + 1), thin = value(1, (p.y * s + bend) * 34, 5, seed + 2);
  const grain = RockNoise.hash(Math.round(p.x * 420 * s), Math.round(p.y * 420 * s), Math.round(p.z * 420 * s), seed) - 0.5, stain = fractal(p.x * 1.4 * s, p.y * 1.4 * s, p.z * 1.4 * s, 3, seed + 3);
  out.light = 0.76 + band * 0.22 + thin * 0.1 + (p.layer - 0.5) * 0.42 + grain * 0.16 + stain * 0.26 + p.relief * 0.12;
  warm((p.layer - 0.5) * 1.3 + band * 0.5 + stain * 0.5, out, 0.13);
};

/** Pale, with grey stains that run down it. */
const limestone: Paint = (p, s, seed, out) => {
  const cloud = fractal(p.x * 1.7 * s, p.y * 1.7 * s, p.z * 1.7 * s, 4, seed), run = fractal(p.x * 5 * s, p.y * 0.55 * s, p.z * 5 * s, 3, seed + 4), spot = value(p.x * 26 * s, p.y * 26 * s, p.z * 26 * s, seed + 6);
  out.light = 0.82 + cloud * 0.3 - Math.max(run, 0) * 0.55 + spot * 0.07 + (p.layer - 0.5) * 0.2 + (p.block - 0.5) * 0.12 + p.relief * 0.14;
  warm(cloud * 0.9 - Math.max(run, 0) * 1.1 + (p.layer - 0.5) * 0.6, out, 0.09);
};

/** Dark and fine, a little rusty. */
const basalt: Paint = (p, s, seed, out) => {
  const cloud = fractal(p.x * 2.4 * s, p.y * 2.4 * s, p.z * 2.4 * s, 4, seed), pore = value(p.x * 60 * s, p.y * 60 * s, p.z * 60 * s, seed + 2), rust = Math.max(fractal(p.x * 3.3 * s, p.y * 1.6 * s, p.z * 3.3 * s, 3, seed + 8) - 0.12, 0);
  out.light = 0.62 + cloud * 0.36 - Math.max(pore - 0.45, 0) * 0.7 + (p.block - 0.5) * 0.3 + p.relief * 0.2;
  out.tint = [1 + rust * 0.9, 1 + rust * 0.3, 1 - rust * 0.3];
};

/** Thin sheets, blue to green, some rusty. */
const slate: Paint = (p, s, seed, out) => {
  const bend = fractal(p.x * s, p.y * s, p.z * s, 2, seed) * 0.12, sheet = value(2, (p.y * s + bend) * 42, 9, seed + 1), cloud = fractal(p.x * 2 * s, p.y * 3 * s, p.z * 2 * s, 3, seed + 3), rust = Math.max(cloud - 0.2, 0) + Math.max(p.layer - 0.78, 0);
  out.light = 0.66 + sheet * 0.14 + cloud * 0.28 + (p.layer - 0.5) * 0.4 + p.relief * 0.14;
  out.tint = [mix(0.96, 1.25, rust), mix(1, 1.05, rust), mix(1.04, 0.85, rust)];
};

export const STONE_PAINTS: Record<StoneKind, Paint> = { granite, sandstone, limestone, basalt, slate };
