/** Trees with needles, a palm, and one without leaves. */
import { DEFAULT_BRANCH, DEFAULT_FOLIAGE, DEFAULT_LEAVES, DEFAULT_TRUNK, DEFAULT_TWIGS } from '../../../prop-types';
import { TreePreset } from './tree-preset';

const conifer: TreePreset = {
  id: 'conifer',
  recipe: {
    height: 9,
    nodes: [
      { ...DEFAULT_TRUNK, radius: 0.022, radiusCurve: [[0, 1], [1, 0.05]], randomness: 0.05, upAttraction: 0.95, flare: 0.4, flareCount: 4 },
      { ...DEFAULT_BRANCH, count: 85, start: 0, end: 0.99, length: 1, lengthCurve: [[0, 1], [1, 0.9]], angle: 84, radius: 0.32, randomness: 0.12, gravity: 0.25, spin: 137.5 },
      { ...DEFAULT_TWIGS, count: 8, start: 0.15, end: 0.95, length: 0.38, angle: 55, randomness: 0.2, gravity: 0.3, flatness: 0.85 },
      { ...DEFAULT_LEAVES, count: 4, start: 0.25, size: 0.058 },
    ],
    crown: { shape: 'cone', base: 0.1, width: 0.24, unevenness: 0.25 },
    leafShape: 'sprays',
    foliage: { ...DEFAULT_FOLIAGE, layout: 'sprig', form: 'needle', count: 110, length: 0.058, width: 1.7, spread: 0.85, twig: 0.5, variation: 0.8 },
    barkKind: 'scales',
    barkRepeat: 2,
    barkStretch: 1.2,
    barkColor: '#6a5445',
    barkDark: '#2b211a',
    leafColor: '#3a5f36',
    leafColor2: '#6b9050',
  },
};

/** A Scots pine: a tall bare trunk and an uneven crown at its top. */
const pine: TreePreset = {
  id: 'pine',
  recipe: {
    height: 16,
    nodes: [
      { ...DEFAULT_TRUNK, radius: 0.021, radiusCurve: [[0, 1], [0.6, 0.72], [1, 0.12]], randomness: 0.13, upAttraction: 0.85, flare: 0.4, rootHeight: 0.04, flareCount: 4 },
      { ...DEFAULT_BRANCH, count: 46, start: 0, end: 0.98, length: 1, lengthCurve: [[0, 0.8], [1, 0.9]], angle: 72, radius: 0.42, randomness: 0.55, gravity: -0.35 },
      { ...DEFAULT_TWIGS, count: 9, start: 0.35, end: 1, length: 0.42, angle: 45, radius: 0.5, randomness: 0.45, gravity: -0.35 },
      { ...DEFAULT_LEAVES, count: 8, start: 0.3, size: 0.045 },
    ],
    crown: { shape: 'dome', base: 0.5, width: 0.25, unevenness: 0.7 },
    leafShape: 'sprays',
    foliage: { ...DEFAULT_FOLIAGE, layout: 'sprig', form: 'needle', count: 42, length: 0.15, width: 0.6, spread: 0.75, lift: 15, twig: 0.5, variation: 0.8 },
    barkKind: 'scales',
    barkRepeat: 2,
    barkStretch: 1.3,
    barkColor: '#a8714a',
    barkDark: '#3a2519',
    leafColor: '#44683f',
    leafColor2: '#7a9c5c',
  },
};

/** Narrow as a column, its branches held up against the trunk. */
const cypress: TreePreset = {
  id: 'cypress',
  recipe: {
    height: 12,
    nodes: [
      { ...DEFAULT_TRUNK, radius: 0.018, radiusCurve: [[0, 1], [1, 0.08]], randomness: 0.05, upAttraction: 0.95, flare: 0.4, rootHeight: 0.04, flareCount: 5 },
      { ...DEFAULT_BRANCH, count: 80, start: 0, end: 0.99, length: 1, lengthCurve: [[0, 1], [1, 1]], angle: 34, radius: 0.35, randomness: 0.2, gravity: -0.7 },
      { ...DEFAULT_TWIGS, count: 5, start: 0.1, end: 0.98, length: 0.4, angle: 30, randomness: 0.25, gravity: -0.6 },
      { ...DEFAULT_LEAVES, count: 5, start: 0.1, size: 0.042 },
    ],
    crown: { shape: 'column', base: 0.04, width: 0.11, unevenness: 0.2 },
    leafShape: 'sprays',
    foliage: { ...DEFAULT_FOLIAGE, layout: 'sprig', form: 'needle', count: 130, length: 0.07, width: 2.4, spread: 0.55, lift: 25, twig: 0.3, variation: 0.8 },
    barkKind: 'ridges',
    barkRepeat: 1,
    barkStretch: 2,
    barkColor: '#7b6a5a',
    barkDark: '#362b22',
    leafColor: '#375c30',
    leafColor2: '#678c48',
  },
};

/** Fronds from the top of a trunk with rings. */
const palm: TreePreset = {
  id: 'palm',
  recipe: {
    height: 10,
    nodes: [
      { ...DEFAULT_TRUNK, radius: 0.02, radiusCurve: [[0, 1], [0.12, 0.78], [0.9, 0.62], [1, 0.7]], randomness: 0.14, upAttraction: 0.35, flare: 0.5, rootHeight: 0.05, flareCount: 0 },
      { ...DEFAULT_LEAVES, count: 30, start: 0.985, size: 0.42 },
    ],
    crown: { shape: 'dome', base: 0.7, width: 0.4, unevenness: 0.2 },
    leafShape: 'fronds',
    foliage: { ...DEFAULT_FOLIAGE, layout: 'pairs', form: 'needle', count: 84, length: 0.6, width: 0.55, spread: 0.6, veins: 0.5, twig: 0.8, variation: 0.6 },
    barkKind: 'rings',
    barkRepeat: 1,
    barkStretch: 1.6,
    barkColor: '#94836c',
    barkDark: '#453828',
    leafColor: '#48692c',
    leafColor2: '#83a04a',
  },
};

/** Bare, dead wood. */
const dead: TreePreset = {
  id: 'dead',
  recipe: {
    height: 9,
    nodes: [
      { ...DEFAULT_TRUNK, radius: 0.036, radiusCurve: [[0, 1], [0.4, 0.75], [1, 0.2]], randomness: 0.35, upAttraction: 0.4, flare: 0.9, rootHeight: 0.09, flareCount: 5, fork: 3, forkHeight: 0.38, forkSpread: 34 },
      { ...DEFAULT_BRANCH, count: 13, start: 0.15, end: 0.97, length: 0.95, lengthCurve: [[0, 0.5], [0.3, 1], [0.5, 0.45], [1, 0.8]], angle: 55, radius: 0.55, randomness: 0.95, gravity: 0 },
      { ...DEFAULT_TWIGS, count: 7, start: 0.25, end: 0.98, length: 0.5, angle: 50, radius: 0.55, randomness: 0.8, gravity: 0 },
      { ...DEFAULT_TWIGS, count: 4, start: 0.3, end: 1, length: 0.5, angle: 45, radius: 0.55, randomness: 0.8, gravity: 0.1 },
    ],
    crown: { shape: 'round', base: 0.32, width: 0.38, unevenness: 0.6 },
    leafShape: 'sprays',
    foliage: { ...DEFAULT_FOLIAGE, layout: 'sprig' },
    barkKind: 'bare',
    barkRepeat: 2,
    barkStretch: 2.5,
    barkColor: '#a39a8c',
    barkDark: '#443b32',
    leafColor: '#6b5a34',
    leafColor2: '#92804c',
  },
};

export const OTHER_TREES = { conifer, pine, cypress, palm, dead };
