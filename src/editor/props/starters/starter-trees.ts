import type { TerrainPropEntry } from 'omega-game-engine';
import { TREE_PRESETS, TreePreset } from '@editor/props/generators/tree/tree-presets';
import { PropDefaults } from '@editor/props/prop-defaults';
import { PropDocument } from '@editor/props/prop-types';

/** Where the starter trees go in a project. */
export const STARTER_FOLDER = 'Props/Trees';

/** A tree a terrain starts with. */
export interface StarterTree {
  id: TreePreset['id'];
  /** Its file, without the extension. */
  file: string;
  /** How it grows on a terrain. */
  grows: Pick<TerrainPropEntry, 'weight' | 'size'> & Partial<Pick<TerrainPropEntry, 'heights'>>;
}

/** Leafy trees low down, few of them oaks, with bushes among them; conifers and pines go on higher up. */
export const STARTER_TREES: readonly StarterTree[] = [
  { id: 'broadleaf', file: 'Broadleaf', grows: { weight: 1, size: [0.8, 1.25], heights: [-1000, 25] } },
  { id: 'conifer', file: 'Conifer', grows: { weight: 0.7, size: [0.9, 1.6] } },
  { id: 'birch', file: 'Birch', grows: { weight: 0.5, size: [0.7, 1.1], heights: [-1000, 30] } },
  { id: 'oak', file: 'Oak', grows: { weight: 0.3, size: [0.75, 1.15], heights: [-1000, 20] } },
  { id: 'pine', file: 'Pine', grows: { weight: 0.4, size: [0.7, 1.1] } },
  { id: 'bush', file: 'Bush', grows: { weight: 0.8, size: [0.6, 1.3], heights: [-1000, 35] } },
];

export class StarterTrees {
  /** The document of a starter: a new tree with its preset. */
  static document(tree: StarterTree): PropDocument {
    return { ...PropDefaults.create('tree'), recipe: structuredClone(TREE_PRESETS.find((p) => p.id === tree.id)!.recipe) };
  }

  /** A terrain's entry of a starter. */
  static entry(tree: StarterTree, asset: string): TerrainPropEntry {
    return { asset, layers: [], enabled: true, ...structuredClone(tree.grows) };
  }

  /** A library with the starters in the place of the engine's simple trees; what is of the project stays. */
  static into(entries: readonly TerrainPropEntry[], starters: readonly TerrainPropEntry[], max: number): TerrainPropEntry[] {
    const kept = entries.filter((e) => !e.asset.startsWith('builtin:'));
    return [...kept, ...starters.filter((s) => !kept.some((e) => e.asset === s.asset))].slice(0, max);
  }
}
