import { bakeGeometry, bakeStats, propBinInput } from '../../bake/bake';
import { VERTEX_FLOATS, VERTEX_LAYOUT, EXTRA } from '../../format/prop-vertex';
import { propFrom, readProp, writeProp } from '../../prop-document';
import { DEFAULT_TREE_RECIPE, newProp, PropDocument, TreeRecipe } from '../../prop-types';
import { treeTexture } from '../../textures/tree-texture';
import { curveAt, random } from './tree-math';
import { TREE_PRESETS } from './tree-presets';
import { growTree } from './tree-skeleton';

function treeDoc(recipe: TreeRecipe = structuredClone(DEFAULT_TREE_RECIPE)): PropDocument {
  return { ...newProp('tree'), recipe, variants: 2, lod: { levels: 3, distances: [40, 80] } };
}

describe('tree generator', () => {
  it('is the default for new trees', () => {
    const doc = newProp('tree');
    expect(doc.generator).toBe('tree');
    expect((doc.recipe as TreeRecipe).nodes.map((n) => n.kind)).toEqual(['trunk', 'branch', 'branch', 'leaf']);
  });

  it('reads curves and seeds the same way every time', () => {
    expect(curveAt([[0, 1], [1, 0]], 0.25)).toBeCloseTo(0.75);
    expect(curveAt([[0.2, 0.5], [1, 1]], 0)).toBe(0.5);
    const a = random(7), b = random(7);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it('grows each function on the branches of the one before', () => {
    const s = growTree(DEFAULT_TREE_RECIPE, 3);
    const levels = new Set(s.branches.map((b) => b.level));
    expect([...levels].sort()).toEqual([0, 1, 2]);
    expect(s.branches.filter((b) => b.level === 1).length).toBeLessThanOrEqual(DEFAULT_TREE_RECIPE.nodes[1].kind === 'branch' ? 9 : 0);
    expect(s.leaves.length).toBeGreaterThan(20);
    // Without branch functions the leaves grow on the trunk.
    const bare = growTree({ ...DEFAULT_TREE_RECIPE, nodes: [DEFAULT_TREE_RECIPE.nodes[0], DEFAULT_TREE_RECIPE.nodes[3]] }, 3);
    expect(bare.branches.length).toBe(1);
    expect(bare.leaves.length).toBeGreaterThan(0);
  });

  it('bakes a tree about 1 high, lighter at every level, with wind and AO', () => {
    const doc = treeDoc();
    const g = bakeGeometry(doc);
    expect(g.meshes.length).toBe(6);
    expect(g.footprint.height).toBeGreaterThan(0.8);
    expect(g.footprint.height).toBeLessThan(1.4);
    expect(g.footprint.trunk).toBeGreaterThan(0);
    const [l0, l1, l2] = bakeStats(g).levels;
    expect(l1.triangles).toBeLessThan(l0.triangles);
    expect(l2.triangles).toBeLessThan(l1.triangles);
    const m = g.meshes[0].mesh;
    let maxWind = 0, minAo = 1;
    for (let o = 0; o < m.vertices.length; o += VERTEX_FLOATS) {
      maxWind = Math.max(maxWind, m.vertices[o + VERTEX_LAYOUT.extra.offset + EXTRA.windLevel]);
      minAo = Math.min(minAo, m.vertices[o + VERTEX_LAYOUT.extra.offset + EXTRA.ao]);
    }
    expect(maxWind).toBeGreaterThan(0.2);
    expect(minAo).toBeLessThan(0.7);
    // Variants differ.
    expect(g.meshes[0].mesh.vertices.length === g.meshes[3].mesh.vertices.length && g.meshes[0].mesh.vertices[100] === g.meshes[3].mesh.vertices[100]).toBeFalse();
  });

  it('cuts out leaf cards and draws them on both sides', () => {
    const recipe = { ...structuredClone(DEFAULT_TREE_RECIPE), leafShape: 'cards' as const };
    const input = propBinInput(treeDoc(recipe), bakeGeometry(treeDoc(recipe)));
    expect(input.doubleSided).toBeTrue();
    expect(input.alphaCutoff).toBe(0.5);
    const tex = treeTexture(recipe, 1, 32);
    expect(tex.width).toBe(64);
    // The leaf half has transparent ground and opaque leaves.
    const alphas = new Set<number>();
    for (let y = 0; y < 32; y++) for (let x = 32; x < 64; x++) alphas.add(tex.pixels[(y * 64 + x) * 4 + 3]);
    expect(alphas.has(0)).toBeTrue();
    expect(alphas.has(255)).toBeTrue();
    expect(propBinInput(treeDoc(), bakeGeometry(treeDoc())).alphaCutoff).toBe(0);
  });

  it('round-trips and repairs tree recipes', () => {
    const doc = treeDoc(structuredClone(TREE_PRESETS[1].recipe));
    expect(readProp(writeProp(doc))).toEqual(doc);
    const p = propFrom({ category: 'tree', generator: 'tree', recipe: { nodes: [{ kind: 'leaf', count: 500 }, { kind: 'bogus' }, { kind: 'branch', angle: -5, lengthCurve: [[1, 2]] }] } });
    const nodes = (p.recipe as TreeRecipe).nodes;
    expect(nodes.map((n) => n.kind)).toEqual(['trunk', 'leaf', 'branch']);
    expect((nodes[1] as any).count).toBe(60);
    expect((nodes[2] as any).angle).toBe(0);
    expect((nodes[2] as any).lengthCurve.length).toBeGreaterThanOrEqual(2);
  });

  it('bakes every preset', () => {
    for (const preset of TREE_PRESETS) {
      const g = bakeGeometry(treeDoc(structuredClone(preset.recipe)));
      expect(g.meshes.every((m) => m.mesh.indices.length > 0)).withContext(preset.id).toBeTrue();
    }
  });
});
