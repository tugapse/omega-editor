/** Trees with broad leaves. */
import { DEFAULT_BRANCH, DEFAULT_FOLIAGE, DEFAULT_LEAVES, DEFAULT_TRUNK, DEFAULT_TWIGS, DEFAULT_TREE_RECIPE } from '../../../prop-types';
import { TreePreset } from './tree-preset';

const oak: TreePreset = {
  id: 'oak',
  recipe: {
    height: 14,
    nodes: [
      { ...DEFAULT_TRUNK, radius: 0.044, radiusCurve: [[0, 1], [0.3, 0.8], [1, 0.2]], randomness: 0.4, upAttraction: 0.25, flare: 0.8, rootHeight: 0.09, flareCount: 6, fork: 4, forkHeight: 0.27, forkSpread: 46 },
      { ...DEFAULT_BRANCH, count: 11, start: 0.15, end: 0.97, length: 1, lengthCurve: [[0, 1], [1, 0.8]], angle: 58, radius: 0.62, randomness: 0.75, gravity: -0.05 },
      { ...DEFAULT_TWIGS, count: 8, start: 0.2, end: 0.98, length: 0.5, angle: 50, radius: 0.55, randomness: 0.7, gravity: 0 },
      { ...DEFAULT_LEAVES, count: 8, start: 0.2, size: 0.066 },
    ],
    crown: { shape: 'dome', base: 0.24, width: 0.5, unevenness: 0.5 },
    leafShape: 'sprays',
    foliage: { ...DEFAULT_FOLIAGE, layout: 'sprig', form: 'lobed', count: 70, length: 0.19, width: 1.2, spread: 0.8, veins: 0.7, twig: 0.5 },
    barkKind: 'ridges',
    barkRepeat: 2,
    barkStretch: 1.8,
    barkColor: '#7a6d60',
    barkDark: '#2a231d',
    leafColor: '#3a5624',
    leafColor2: '#6d8437',
  },
};

const maple: TreePreset = {
  id: 'maple',
  recipe: {
    height: 12,
    nodes: [
      { ...DEFAULT_TRUNK, radius: 0.027, radiusCurve: [[0, 1], [0.4, 0.8], [1, 0.15]], randomness: 0.25, upAttraction: 0.6, flare: 0.6, rootHeight: 0.06, fork: 3, forkHeight: 0.32, forkSpread: 28 },
      { ...DEFAULT_BRANCH, count: 12, start: 0.1, end: 0.97, length: 1, lengthCurve: [[0, 1], [1, 0.8]], angle: 46, radius: 0.6, randomness: 0.4, gravity: -0.15 },
      { ...DEFAULT_TWIGS, count: 8, start: 0.2, end: 0.98, length: 0.48, angle: 45, radius: 0.55, randomness: 0.45, gravity: 0.05 },
      { ...DEFAULT_LEAVES, count: 8, start: 0.15, size: 0.07 },
    ],
    crown: { shape: 'oval', base: 0.22, width: 0.36, unevenness: 0.5 },
    leafShape: 'sprays',
    foliage: { ...DEFAULT_FOLIAGE, layout: 'sprig', form: 'maple', count: 50, length: 0.2, width: 1, spread: 0.85, teeth: 0.4, veins: 0.6, twig: 0.35 },
    barkKind: 'plates',
    barkRepeat: 2,
    barkStretch: 1.8,
    barkColor: '#7d7268',
    barkDark: '#37302a',
    leafColor: '#a8431c',
    leafColor2: '#d98a2b',
  },
};

const birch: TreePreset = {
  id: 'birch',
  recipe: {
    height: 9,
    nodes: [
      { ...DEFAULT_TRUNK, radius: 0.016, radiusCurve: [[0, 1], [1, 0.12]], randomness: 0.1, upAttraction: 0.9, flare: 0.3, flareCount: 3 },
      { ...DEFAULT_BRANCH, count: 34, start: 0, end: 0.98, length: 1, lengthCurve: [[0, 1], [1, 0.8]], angle: 42, radius: 0.5, randomness: 0.3, gravity: 0 },
      { ...DEFAULT_TWIGS, count: 9, start: 0.15, length: 0.5, angle: 45, randomness: 0.35, gravity: 0.6 },
      { ...DEFAULT_LEAVES, count: 7, start: 0.12, size: 0.058 },
    ],
    crown: { shape: 'oval', base: 0.24, width: 0.24, unevenness: 0.5 },
    leafShape: 'sprays',
    foliage: { ...DEFAULT_FOLIAGE, layout: 'sprig', form: 'heart', count: 70, length: 0.105, width: 0.8, spread: 0.8, teeth: 0.4, twig: 0.25 },
    barkKind: 'paper',
    barkRepeat: 1,
    barkStretch: 1,
    barkColor: '#d8d2c4',
    barkDark: '#2e2a26',
    leafColor: '#55772c',
    leafColor2: '#8fae4a',
  },
};

/** Its twigs hang like strings, nearly to the ground. */
const willow: TreePreset = {
  id: 'willow',
  recipe: {
    height: 11,
    nodes: [
      { ...DEFAULT_TRUNK, radius: 0.038, radiusCurve: [[0, 1], [0.4, 0.8], [1, 0.2]], randomness: 0.4, upAttraction: 0.3, flare: 0.7, rootHeight: 0.08, fork: 4, forkHeight: 0.28, forkSpread: 38 },
      { ...DEFAULT_BRANCH, count: 10, start: 0.25, end: 0.98, length: 0.95, lengthCurve: [[0, 0.9], [1, 0.9]], angle: 55, radius: 0.55, randomness: 0.35, gravity: 0.4 },
      { ...DEFAULT_TWIGS, count: 14, start: 0.2, end: 1, length: 1.4, lengthCurve: [[0, 0.8], [1, 1]], angle: 50, radius: 0.35, randomness: 0.2, gravity: 2 },
      { ...DEFAULT_LEAVES, count: 11, start: 0.08, size: 0.06 },
    ],
    crown: { shape: 'dome', base: 0.3, width: 0.42, unevenness: 0.45 },
    leafShape: 'sprays',
    foliage: { ...DEFAULT_FOLIAGE, layout: 'sprig', form: 'pointed', count: 65, length: 0.24, width: 0.55, spread: 0.45, veins: 0.4, twig: 0.25 },
    barkKind: 'ridges',
    barkRepeat: 2,
    barkStretch: 1.5,
    barkColor: '#80735f',
    barkDark: '#352c22',
    leafColor: '#5d7a34',
    leafColor2: '#93aa55',
  },
};

/** A flat, wide top over a bare trunk. */
const acacia: TreePreset = {
  id: 'acacia',
  recipe: {
    height: 8,
    nodes: [
      { ...DEFAULT_TRUNK, radius: 0.026, radiusCurve: [[0, 1], [0.5, 0.75], [1, 0.2]], randomness: 0.3, upAttraction: 0.3, flare: 0.4, rootHeight: 0.05, fork: 5, forkHeight: 0.38, forkSpread: 44 },
      { ...DEFAULT_BRANCH, count: 13, start: 0, end: 0.98, length: 1, lengthCurve: [[0, 0.9], [1, 0.9]], angle: 58, radius: 0.6, randomness: 0.45, gravity: 0 },
      { ...DEFAULT_TWIGS, count: 8, start: 0.35, end: 1, length: 0.45, angle: 42, radius: 0.5, randomness: 0.5, gravity: -0.1, flatness: 0.6 },
      { ...DEFAULT_LEAVES, count: 7, start: 0.25, size: 0.07 },
    ],
    crown: { shape: 'umbrella', base: 0.66, width: 0.6, unevenness: 0.3 },
    leafShape: 'sprays',
    foliage: { ...DEFAULT_FOLIAGE, layout: 'sprig', form: 'oval', count: 150, length: 0.07, width: 0.8, spread: 0.85, veins: 0.2, twig: 0.4 },
    barkKind: 'ridges',
    barkRepeat: 2,
    barkStretch: 1.4,
    barkColor: '#6e6052',
    barkDark: '#2b231c',
    leafColor: '#4f6a2c',
    leafColor2: '#869a4b',
  },
};

/** Many thin stems from the ground. */
const bush: TreePreset = {
  id: 'bush',
  recipe: {
    height: 1.6,
    nodes: [
      { ...DEFAULT_TRUNK, radius: 0.022, radiusCurve: [[0, 1], [1, 0.4]], randomness: 0.3, upAttraction: 0.3, flare: 0.2, rootHeight: 0.03, fork: 5, forkHeight: 0.05, forkSpread: 50 },
      { ...DEFAULT_BRANCH, count: 9, start: 0.1, end: 0.97, length: 0.9, lengthCurve: [[0, 1], [1, 0.8]], angle: 48, radius: 0.6, randomness: 0.5, gravity: -0.1 },
      { ...DEFAULT_TWIGS, count: 5, start: 0.25, end: 0.98, length: 0.5, angle: 45, radius: 0.6, randomness: 0.5, gravity: 0 },
      { ...DEFAULT_LEAVES, count: 6, start: 0.15, size: 0.12 },
    ],
    crown: { shape: 'dome', base: 0.03, width: 0.5, unevenness: 0.5 },
    leafShape: 'sprays',
    foliage: { ...DEFAULT_FOLIAGE, layout: 'sprig', form: 'oval', count: 70, length: 0.15, width: 1.1, spread: 0.8, veins: 0.5, twig: 0.4 },
    barkKind: 'smooth',
    barkRepeat: 1,
    barkStretch: 1.5,
    barkColor: '#6f6253',
    barkDark: '#3a3028',
    leafColor: '#3d5a28',
    leafColor2: '#71903f',
  },
};

export const LEAFY_TREES = { broadleaf: { id: 'broadleaf', recipe: DEFAULT_TREE_RECIPE } as TreePreset, oak, maple, birch, willow, acacia, bush };
