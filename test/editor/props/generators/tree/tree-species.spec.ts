import { MAX_LEAVES, TreeBasics } from '@editor/props/generators/tree/tree-basics';
import { TREE_PRESETS } from '@editor/props/generators/tree/tree-presets';
import { TreeSpecies } from '@editor/props/generators/tree/tree-species';
import { TreeRecipe } from '@editor/props/prop-types';

const recipe = (id: string): TreeRecipe => structuredClone(TREE_PRESETS.find((p) => p.id === id)!.recipe);

describe('The species of a tree', () => {
  it('is told apart from every other', () => {
    for (const p of TREE_PRESETS) expect(TreeSpecies.of(p.recipe)?.id).toBe(p.id);
  });

  it('stays through the simple settings, which count as changes', () => {
    for (const p of TREE_PRESETS) {
      let r = structuredClone(p.recipe);
      expect(TreeSpecies.isUntouched(r)).toBeTrue();
      r = { ...r, height: 5.5, leafColor: '#123456', crown: { ...r.crown, width: 0.2 } };
      r = { ...r, ...TreeBasics.withTrunk(r, 0.05) };
      r = { ...r, ...TreeBasics.withLeaves(r, 3) };
      expect(TreeSpecies.of(r)?.id).toBe(p.id);
      expect(TreeSpecies.isUntouched(r)).toBeFalse();
    }
  });

  it('is known by another bark too, as in birches from before barks had kinds, and is none for a tree of another build', () => {
    expect(TreeSpecies.of({ ...recipe('birch'), barkKind: 'plates' })?.id).toBe('birch');
    const oak = recipe('oak');
    expect(TreeSpecies.of({ ...oak, crown: { ...oak.crown, shape: 'column' } })).toBeNull();
  });
});

describe('The simple settings of a tree', () => {
  it('change the trunk alone, and every leaf by as much', () => {
    const oak = recipe('oak');
    oak.nodes.push({ kind: 'leaf', count: 40, start: 0, size: 0.1 });
    const wide = { ...oak, ...TreeBasics.withTrunk(oak, 0.1) };
    expect(TreeBasics.trunk(wide)).toBe(0.1);
    expect(wide.nodes.slice(1)).toEqual(oak.nodes.slice(1));
    const full = { ...oak, ...TreeBasics.withLeaves(oak, TreeBasics.leaves(oak)! / 2) };
    expect(TreeBasics.leaves(full)).toBe(4);
    expect(full.nodes.at(-1)).toEqual(jasmine.objectContaining({ count: 20 }));
    expect(({ ...oak, ...TreeBasics.withLeaves(oak, 60) }).nodes.at(-1)).toEqual(jasmine.objectContaining({ count: MAX_LEAVES }));
  });

  it('leave out what a tree does not have', () => {
    expect(TreeBasics.leaves(recipe('dead'))).toBeNull();
    expect(TreeBasics.hasCrown(recipe('palm'))).toBeFalse();
    expect(TreeBasics.hasCrown(recipe('oak'))).toBeTrue();
  });
});
