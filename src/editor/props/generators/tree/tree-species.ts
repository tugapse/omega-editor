import { TreeRecipe } from '../../prop-types';
import { TREE_PRESETS, TreePreset } from './tree-presets';

/** Tells which species a tree was started from. */
export class TreeSpecies {
  /** By what its simple settings leave alone: how it grows, its crown's shape and its leaves. Null when it is none of them. */
  static of(recipe: TreeRecipe): TreePreset | null {
    const own = TreeSpecies.traits(recipe);
    return TREE_PRESETS.find((p) => TreeSpecies.traits(p.recipe) === own) ?? null;
  }

  /** Whether it is a species as it comes, with no changes to lose. */
  static isUntouched(recipe: TreeRecipe): boolean {
    const text = JSON.stringify(recipe);
    return TREE_PRESETS.some((p) => JSON.stringify(p.recipe) === text);
  }

  private static traits(r: TreeRecipe): string {
    return [r.crown.shape, r.leafShape, r.foliage.form, ...r.nodes.map((n) => n.kind)].join();
  }
}
