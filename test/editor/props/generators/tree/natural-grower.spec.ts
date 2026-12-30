import { DEFAULT_TREE_RECIPE, TREE_CROWN_SHAPES, TreeCrown, TreeRecipe, TreeTrunkNode } from 'src/editor/props/prop-types';
import { CrownShape } from 'src/editor/props/generators/tree/crown-shape';
import { LeafFronds } from 'src/editor/props/generators/tree/leaf-fronds';
import { LeafSprays } from 'src/editor/props/generators/tree/leaf-sprays';
import { TreeGrower } from 'src/editor/props/generators/tree/tree-grower';
import { TREE_PRESETS } from 'src/editor/props/generators/tree/tree-presets';
import { PropDocumentFile } from 'src/editor/props/prop-document-file';
import { DEFAULT_FOLIAGE } from 'src/editor/props/prop-types';
import { SprigLayout } from 'src/editor/props/textures/sprig-layout';

const SHAPES = TREE_CROWN_SHAPES.filter((s) => s !== 'free');
const crown = (change: Partial<TreeCrown> = {}): TreeCrown => ({ shape: 'round', base: 0.3, width: 0.3, unevenness: 0, ...change });
const recipe = (change: Partial<TreeRecipe> = {}): TreeRecipe => ({ ...structuredClone(DEFAULT_TREE_RECIPE), ...change });
const spread = (r: TreeRecipe): number => {
  const xs = TreeGrower.grow(r, 3).leaves.map((l) => Math.hypot(l.at[0], l.at[2])).sort((a, b) => a - b);
  return xs[Math.floor(xs.length * 0.9)];
};

describe('tree crowns', () => {
  it('hold what is inside each shape, and tell how far its edge is', () => {
    for (const shape of SHAPES) {
      const c = new CrownShape(crown({ shape }), () => 0);
      expect(c.holds([0, 0.6, 0])).withContext(shape).toBeTrue();
      expect(c.holds([0, 0.2, 0])).withContext(shape).toBeFalse();
      expect(c.holds([0.35, 0.6, 0])).withContext(shape).toBeFalse();
      const reach = c.reach([0, 0.6, 0], [1, 0, 0]);
      expect(reach).withContext(shape).toBeGreaterThan(0.03);
      expect(reach).withContext(shape).toBeLessThan(0.31);
      expect(c.reach([0, 0.6, 2], [0, 0, 1])).toBe(0);
    }
  });

  it('stand round a trunk that leans', () => {
    const c = new CrownShape(crown(), () => 0);
    c.follow([[0, 0, 0], [0.5, 0.5, 0], [0.5, 1, 0]]);
    expect(c.holds([0.5, 0.65, 0])).toBeTrue();
    expect(c.holds([0, 0.65, 0])).toBeFalse();
  });

  it('are filled by the tree: wider when wider, and every branch ends in leaves', () => {
    expect(spread(recipe({ crown: crown({ width: 0.5 }) }))).toBeGreaterThan(spread(recipe({ crown: crown({ width: 0.2 }) })) * 1.4);
    for (const preset of TREE_PRESETS.filter((p) => p.recipe.nodes.some((n) => n.kind === 'leaf'))) {
      const s = TreeGrower.grow(preset.recipe, 4);
      const tips = s.branches.filter((b) => b.level > 0).map((b) => b.points[b.points.length - 1]);
      const bare = tips.filter((t) => !s.leaves.some((l) => Math.hypot(l.at[0] - t[0], l.at[1] - t[1], l.at[2] - t[2]) < 0.02));
      expect(bare.length).withContext(preset.id).toBe(0);
    }
  });

  it('part the trunk into leaders that start as wide as it ends', () => {
    const r = recipe(), trunk = r.nodes[0] as TreeTrunkNode;
    trunk.fork = 4;
    const stems = TreeGrower.grow(r, 2).branches.filter((b) => b.level === 0);
    expect(stems.length).toBe(5);
    expect(stems[1].radii[0]).toBeCloseTo(stems[0].radii.at(-1)!, 3);
    trunk.fork = 0;
    expect(TreeGrower.grow(r, 2).branches.filter((b) => b.level === 0).length).toBe(1);
  });

  it('are reached by every leader, also from far under them', () => {
    const r = recipe({ crown: crown({ shape: 'umbrella', base: 0.7, width: 0.5 }) });
    Object.assign(r.nodes[0], { fork: 4, forkHeight: 0.2, forkSpread: 70 });
    const stems = TreeGrower.grow(r, 2).branches.filter((b) => b.level === 0);
    expect(stems.length).toBe(5);
  });

  it('let branches hang when they are pulled down enough', () => {
    const ends = (gravity: number): number => {
      const r = recipe();
      Object.assign(r.nodes[2], { gravity, length: 1.2, randomness: 0 });
      const twigs = TreeGrower.grow(r, 2).branches.filter((b) => b.level === 2);
      return twigs.reduce((sum, b) => sum + (b.points.at(-1)![1] - b.points.at(-2)![1]) / Math.hypot(...b.points.at(-1)!.map((v, k) => v - b.points.at(-2)![k])), 0) / twigs.length;
    };
    expect(ends(2)).toBeLessThan(-0.8);
    expect(ends(0)).toBeGreaterThan(-0.4);
  });

  it('grow the same tree from the same seed', () => {
    expect(TreeGrower.grow(recipe(), 8)).toEqual(TreeGrower.grow(recipe(), 8));
  });

  it('are free in trees saved before they had a shape, and kept with limits', () => {
    const old = PropDocumentFile.from({ category: 'tree', generator: 'tree', recipe: { nodes: [{ kind: 'trunk' }, { kind: 'branch' }] } }).recipe as TreeRecipe;
    expect(old.crown.shape).toBe('free');
    expect((old.nodes[0] as TreeTrunkNode).fork).toBe(0);
    expect(old.leafShape).toBe('clumps');
    const odd = PropDocumentFile.from({ category: 'tree', generator: 'tree', recipe: { nodes: [{ kind: 'trunk' }], crown: { shape: 'cone', base: 7, width: -1 } } }).recipe as TreeRecipe;
    expect(odd.crown).toEqual({ shape: 'cone', base: 0.9, width: 0.05, unevenness: 0.5 });
  });
});

describe('palm fronds', () => {
  it('go round the top, folded along the middle, the old ones lower', () => {
    const leaf = { at: [0, 1, 0] as [number, number, number], along: [0, 1, 0] as [number, number, number], size: 1, wind: 0, phase: 0, rank: 0, turn: 0 };
    const tips = Array.from({ length: 30 }, (_, i) => {
      const [left, right] = LeafFronds.halves(leaf, i, 0.4, 6);
      expect(left.length).toBe(12);
      expect(right[0].at).toEqual(left[1].at);
      return left.at(-1)!.at;
    });
    const quarters = new Set(tips.map((t) => `${t[0] > 0}:${t[2] > 0}`)), heights = tips.map((t) => t[1]);
    expect(quarters.size).toBe(4);
    expect(Math.max(...heights)).toBeGreaterThan(1.1);
    expect(Math.min(...heights)).toBeLessThan(0.85);
  });
});

describe('leaf sprays', () => {
  it('grow out of the twig and hang towards their ends', () => {
    const leaf = { at: [0, 1, 0] as [number, number, number], along: [1, 0, 0] as [number, number, number], size: 1, wind: 0, phase: 0, rank: 0, turn: 0 };
    const cards = LeafSprays.cards(leaf, 0.2, [1, 0, 0], 2, 3);
    expect(cards.length).toBe(2);
    for (const card of cards) {
      expect(card.length).toBe(6);
      const middle = (r: number, k: number) => (card[r * 2].at[k] + card[r * 2 + 1].at[k]) / 2;
      expect(middle(2, 0)).toBeGreaterThan(middle(0, 0));
      expect(middle(2, 1) - middle(1, 1)).toBeLessThan(middle(1, 1) - middle(0, 1));
    }
  });

  it('stand on edge every second one when they are few, to be seen from the side', () => {
    const leaf = { at: [0, 1, 0] as [number, number, number], along: [1, 0, 0] as [number, number, number], size: 1, wind: 0, phase: 0, rank: 0, turn: 0.4 };
    const flat = (standing: boolean) => LeafSprays.cards(leaf, 0.2, [1, 0, 0], 2, 2, standing).map((c) => Math.abs(c[0].normal[1]));
    expect(flat(true)[1]).toBeLessThan(0.1);
    expect(flat(true)[0]).toBe(flat(false)[0]);
  });

  it('are drawn as a sprig: every leaf joined to a twig', () => {
    const { twigs, leaves } = SprigLayout.make({ ...DEFAULT_FOLIAGE, count: 60 }, 5);
    expect(leaves.length).toBeGreaterThan(50);
    const near = (x: number, y: number) => twigs.some((t) => t.points.slice(1).some(([bx, by], i) => {
      const [ax, ay] = t.points[i], dx = bx - ax, dy = by - ay;
      const k = Math.min(Math.max(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0), 1);
      return Math.hypot(ax + dx * k - x, ay + dy * k - y) < 1e-6;
    }));
    expect(leaves.every((l) => near(l.x, l.y))).toBeTrue();
  });
});
