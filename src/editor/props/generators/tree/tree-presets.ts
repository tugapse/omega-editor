/**
 * Starting points for the tree generator: a recipe each, to change from there.
 */
import { LEAFY_TREES as L } from './presets/leafy-trees';
import { OTHER_TREES as O } from './presets/other-trees';
import { TreePreset } from './presets/tree-preset';

export type { TreePreset, TreePresetId } from './presets/tree-preset';

/** In the order they are offered. */
export const TREE_PRESETS: readonly TreePreset[] = [
  L.broadleaf, L.oak, L.maple, L.birch, L.willow, L.acacia, O.conifer, O.pine, O.cypress, O.palm, L.bush, O.dead,
];
