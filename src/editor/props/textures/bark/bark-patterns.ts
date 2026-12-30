/**
 * How each kind of bark looks at a point of its tile. Every pattern joins
 * itself on all sides, as branches repeat it. Pure.
 */
import { BarkKind } from '../../prop-types';
import { TextureNoise } from '../texture-noise';

/** A point of bark. */
export interface BarkPoint {
  /** How high it is, 0 (deep in a furrow) to 1: its relief. */
  height: number;
  /** Its colour, from the grooves' (0) to the bark's (1). */
  light: number;
}

/** @param u Round the trunk, 0 to 1. @param v Up the trunk, 0 to 1. @param seed The prop's seed. */
export type BarkPattern = (u: number, v: number, seed: number) => BarkPoint;

const clamp = (x: number): number => Math.min(Math.max(x, 0), 1);
const ramp = (x: number): number => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
const same = (height: number): BarkPoint => ({ height: clamp(height), light: clamp(height) });
/** Noise about 0. */
const wander = (u: number, v: number, across: number, up: number, octaves: number, seed: number): number => TextureNoise.fbmGrid(u, v, across, up, octaves, seed) - 0.5;

/** Tall plates with deep furrows between them, fine cracks and grain. */
const plates: BarkPattern = (u, v, seed) => {
  // The furrows wander sideways as they go up, and fray.
  const bend = wander(u, v, 4, 5, 4, seed + 3) * 0.2, slide = wander(u, v, 5, 4, 3, seed + 4) * 0.22;
  const plate = TextureNoise.cells(u + bend, v + slide, 7, 3, seed + 5);
  const small = TextureNoise.cells(u + bend * 1.4, v + slide, 15, 8, seed + 6);
  const furrow = ramp(plate.edge / 0.34), crack = ramp(small.edge / 0.2);
  const grain = TextureNoise.fbmGrid(u + bend, v, 26, 7, 4, seed);
  return same(furrow * (0.55 + 0.2 * plate.id) + furrow * crack * 0.14 + (grain - 0.5) * (0.25 + 0.3 * furrow) + 0.06);
};

/** An oak's: long ridges that part and join again, deep between them, broken across. */
const ridges: BarkPattern = (u, v, seed) => {
  const bend = wander(u, v, 3, 3, 4, seed + 3) * 0.3, slide = wander(u, v, 6, 5, 3, seed + 4) * 0.2;
  const ridge = TextureNoise.cells(u + bend, v + slide, 10, 2, seed + 5);
  const broken = TextureNoise.cells(u + bend, v + slide * 1.5, 10, 12, seed + 6);
  const furrow = ramp(ridge.edge / 0.55), across = ramp(broken.edge / 0.14);
  const grain = wander(u + bend, v, 40, 8, 4, seed);
  return same(0.08 + furrow * (0.62 + 0.16 * ridge.id) + furrow * (across - 1) * 0.22 + grain * (0.2 + 0.35 * furrow));
};

/** A pine's: big flat plates of thin flakes, each of its own shade, dark cracks between them. */
const scales: BarkPattern = (u, v, seed) => {
  const bend = wander(u, v, 5, 5, 4, seed + 3) * 0.16, slide = wander(u, v, 5, 5, 4, seed + 4) * 0.16;
  const plate = TextureNoise.cells(u + bend, v + slide, 5, 4, seed + 5);
  const flake = TextureNoise.cells(u + bend * 1.8, v + slide * 1.8, 13, 10, seed + 6);
  const crack = ramp(plate.edge / 0.22), step = ramp(flake.edge / 0.1);
  const grain = wander(u, v, 24, 18, 4, seed);
  const height = crack * (0.5 + 0.18 * plate.id + 0.2 * flake.id - 0.08 * (1 - step)) + grain * 0.2;
  return { height: clamp(height), light: clamp(crack * (0.55 + 0.4 * flake.id - 0.16 * (1 - step)) + grain * 0.35) };
};

/** A beech's: nearly even, with soft clouds and a few fine lines across. */
const smooth: BarkPattern = (u, v, seed) => {
  const cloud = wander(u, v, 4, 4, 4, seed + 3), fine = wander(u, v, 40, 40, 3, seed);
  const line = ramp((TextureNoise.fbmGrid(u, v + cloud * 0.05, 5, 34, 2, seed + 7) - 0.68) / 0.12);
  return { height: clamp(0.7 + cloud * 0.2 + fine * 0.12 - line * 0.16), light: clamp(0.74 + cloud * 0.6 + fine * 0.25 - line * 0.2) };
};

/** A birch's: pale paper with dark marks across it, and black scars where it has split. */
const paper: BarkPattern = (u, v, seed) => {
  const cloud = wander(u, v, 3, 6, 4, seed + 3), slide = wander(u, v, 4, 6, 3, seed + 4) * 0.05;
  // Short dashes, more of them in some bands than in others.
  const mark = TextureNoise.cells(u, v + slide, 6, 30, seed + 5);
  const dash = mark.id > 0.62 - cloud * 0.5 ? ramp((mark.edge - 0.32) / 0.2) : 0;
  const scar = ramp((TextureNoise.fbmGrid(u, v + slide, 4, 9, 4, seed + 8) - 0.63) / 0.05);
  const peel = TextureNoise.fbmGrid(u, v + slide, 3, 48, 3, seed + 9) - 0.5;
  const dark = Math.max(dash * 0.8, scar);
  return { height: clamp(0.72 + peel * 0.25 - dark * 0.3), light: clamp(0.94 + cloud * 0.25 + peel * 0.22 - dark) };
};

/** Rings a palm's fallen leaves left in its trunk. */
const RINGS = 9;

/** A palm's: a ring for every leaf it had, over upright fibres. */
const rings: BarkPattern = (u, v, seed) => {
  const at = v * RINGS + wander(u, v, 3, RINGS, 3, seed + 3) * 0.7;
  const up = at - Math.floor(at);
  // Each stands out at its lower edge and slopes in to the next.
  const lip = ramp(up / 0.1) * (1 - 0.45 * up);
  const fibre = wander(u, v, 46, 9, 3, seed);
  return same(0.12 + lip * 0.68 + fibre * 0.5);
};

/** Dead wood without its bark: long fibres that turn a little, and splits along them. */
const bare: BarkPattern = (u, v, seed) => {
  const bend = wander(u, v, 2, 3, 3, seed + 3) * 0.22;
  const fibre = wander(u + bend, v, 44, 3, 4, seed), broad = wander(u + bend, v, 9, 2, 3, seed + 4);
  // Splits follow the fibres, and close where the wood holds.
  const line = Math.abs(TextureNoise.fbmGrid(u + bend, v, 9, 1, 2, seed + 5) - 0.5), holds = wander(u, v, 8, 4, 3, seed + 6);
  const open = (1 - ramp(line / 0.05)) * ramp(0.5 + holds * 4);
  return same(0.68 + fibre * 0.6 + broad * 0.35 - open * 0.6);
};

/** The pattern of each kind. */
export const BARK_PATTERNS: Record<BarkKind, BarkPattern> = { plates, ridges, scales, smooth, paper, rings, bare };
