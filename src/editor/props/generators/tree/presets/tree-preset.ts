import { TreeRecipe } from '../../../prop-types';

/** The kinds of tree to start from. */
export type TreePresetId =
  | 'broadleaf' | 'oak' | 'maple' | 'birch' | 'willow' | 'acacia'
  | 'conifer' | 'pine' | 'cypress' | 'palm' | 'bush' | 'dead';

/** A tree to start from. */
export interface TreePreset {
  id: TreePresetId;
  recipe: TreeRecipe;
}
