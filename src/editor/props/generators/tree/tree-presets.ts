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
        { ...DEFAULT_TRUNK, radius: 0.028, radiusCurve: [[0, 1], [1, 0.05]], randomness: 0.05, upAttraction: 0.95, flare: 0.4, flareCount: 4 },
        {
          ...DEFAULT_BRANCH, count: 28, start: 0.12, end: 0.98, length: 0.3, lengthCurve: [[0, 1], [1, 0.08]],
          angle: 82, radius: 0.4, randomness: 0.12, gravity: 0.35, spin: 137.5,
        },
        { ...DEFAULT_TWIGS, count: 4, start: 0.2, length: 0.45, angle: 55, randomness: 0.2, gravity: 0.2 },
        { ...DEFAULT_LEAVES, count: 5, start: 0.1, size: 0.06 },
      ],
      leafShape: 'clumps',
      foliage: DEFAULT_FOLIAGE,
      barkRepeat: 2,
      barkStretch: 1,
      barkColor: '#5a4636',
      barkDark: '#2b211a',
      leafColor: '#1f4a2c',
      leafColor2: '#3a6b3a',
    },
  },
  {
    id: 'birch',
    recipe: {
      nodes: [
        { ...DEFAULT_TRUNK, radius: 0.02, radiusCurve: [[0, 1], [1, 0.2]], randomness: 0.2, upAttraction: 0.75, flare: 0.3, flareCount: 3 },
        { ...DEFAULT_BRANCH, count: 8, start: 0.45, end: 0.97, length: 0.35, lengthCurve: [[0, 0.8], [0.5, 1], [1, 0.4]], angle: 35, gravity: -0.1 },
        { ...DEFAULT_TWIGS, count: 5, length: 0.45, angle: 35, gravity: 0.3 },
        { ...DEFAULT_LEAVES, count: 5, start: 0.3, size: 0.1 },
      ],
      leafShape: 'cards',
      foliage: DEFAULT_FOLIAGE,
      barkRepeat: 1,
      barkStretch: 1,
      barkColor: '#d8d2c4',
      barkDark: '#2e2a26',
      leafColor: '#6c9a3a',
      leafColor2: '#a6c45a',
    },
  },
];
