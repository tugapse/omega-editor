import { TreeRecipe } from '../../prop-types';

/** Most leaves a branch may have. */
export const MAX_LEAVES = 60;

/** The few settings that make most trees, read from and written to the functions of a recipe. */
export class TreeBasics {
  /** Radius of the trunk, over the height of the tree. */
  static trunk(recipe: TreeRecipe): number {
    const trunk = recipe.nodes[0];
    return trunk?.kind === 'trunk' ? trunk.radius : 0;
  }

  static withTrunk(recipe: TreeRecipe, radius: number): Partial<TreeRecipe> {
    return { nodes: recipe.nodes.map((n) => (n.kind === 'trunk' ? { ...n, radius } : n)) };
  }

  /** Leaves on each branch, those of its first leaves; null when it has none. */
  static leaves(recipe: TreeRecipe): number | null {
    const leaf = recipe.nodes.find((n) => n.kind === 'leaf');
    return leaf ? leaf.count : null;
  }

  /** Sets them; where a tree has leaves more than once, the others change as much. */
  static withLeaves(recipe: TreeRecipe, count: number): Partial<TreeRecipe> {
    const before = TreeBasics.leaves(recipe);
    let first = true;
    return {
      nodes: recipe.nodes.map((n) => {
        if (n.kind !== 'leaf') return n;
        const next = first || !before ? count : Math.min(MAX_LEAVES, Math.max(1, Math.round((n.count * count) / before)));
        first = false;
        return { ...n, count: next };
      }),
    };
  }

  /** Whether the crown's outline shapes it: there are branches, and they do not grow free. */
  static hasCrown(recipe: TreeRecipe): boolean {
    return recipe.crown.shape !== 'free' && recipe.nodes.some((n) => n.kind === 'branch');
  }
}
