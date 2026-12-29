/**
 * Starting points for the tree generator: a recipe each, to change from there.
 */
import { DEFAULT_BRANCH, DEFAULT_FOLIAGE, DEFAULT_LEAVES, DEFAULT_TREE_RECIPE, DEFAULT_TRUNK, DEFAULT_TWIGS, TreeRecipe } from '../../prop-types';

export interface TreePreset {
  id: 'broadleaf' | 'conifer' | 'birch';
  recipe: TreeRecipe;
}

export const TREE_PRESETS: readonly TreePreset[] = [
  { id: 'broadleaf', recipe: DEFAULT_TREE_RECIPE },
  {
    id: 'conifer',
    recipe: {
      nodes: [
        { ...DEFAULT_TRUNK, radius: 0.022, radiusCurve: [[0, 1], [1, 0.05]], randomness: 0.05, upAttraction: 0.95, flare: 0.4, flareCount: 4 },
        { ...DEFAULT_BRANCH, count: 85, start: 0, end: 0.99, length: 1, lengthCurve: [[0, 1], [1, 0.9]], angle: 84, radius: 0.32, randomness: 0.12, gravity: 0.25, spin: 137.5 },
        { ...DEFAULT_TWIGS, count: 8, start: 0.15, end: 0.95, length: 0.38, angle: 55, randomness: 0.2, gravity: 0.3, flatness: 0.85 },
        { ...DEFAULT_LEAVES, count: 4, start: 0.25, size: 0.058 },
      ],
      crown: { shape: 'cone', base: 0.1, width: 0.24, unevenness: 0.25 },
      leafShape: 'sprays',
      foliage: { ...DEFAULT_FOLIAGE, layout: 'sprig', form: 'needle', count: 110, length: 0.058, width: 1.7, spread: 0.85, twig: 0.5, variation: 0.8 },
      barkRepeat: 2,
      barkStretch: 1.2,
      barkColor: '#6a5445',
      barkDark: '#2b211a',
      leafColor: '#1c3a22',
      leafColor2: '#3c5e35',
    },
  },
  {
    id: 'birch',
    recipe: {
      nodes: [
        { ...DEFAULT_TRUNK, radius: 0.016, radiusCurve: [[0, 1], [1, 0.12]], randomness: 0.1, upAttraction: 0.9, flare: 0.3, flareCount: 3 },
        { ...DEFAULT_BRANCH, count: 34, start: 0, end: 0.98, length: 1, lengthCurve: [[0, 1], [1, 0.8]], angle: 42, radius: 0.5, randomness: 0.3, gravity: 0 },
        { ...DEFAULT_TWIGS, count: 9, start: 0.15, length: 0.5, angle: 45, randomness: 0.35, gravity: 0.6 },
        { ...DEFAULT_LEAVES, count: 7, start: 0.12, size: 0.058 },
      ],
      crown: { shape: 'oval', base: 0.24, width: 0.24, unevenness: 0.5 },
      leafShape: 'sprays',
      foliage: { ...DEFAULT_FOLIAGE, layout: 'sprig', form: 'heart', count: 70, length: 0.105, width: 0.8, spread: 0.8, teeth: 0.4, twig: 0.25 },
      barkRepeat: 1,
      barkStretch: 1,
      barkColor: '#d8d2c4',
      barkDark: '#2e2a26',
      leafColor: '#55772c',
      leafColor2: '#8fae4a',
    },
  },
];
