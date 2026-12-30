import { VERTEX_FLOATS, VERTEX_LAYOUT, EXTRA } from 'src/editor/props/format/prop-vertices';
import { DEFAULT_TREE_RECIPE, PropDocument, TreeRecipe } from 'src/editor/props/prop-types';
import { TREE_PRESETS } from 'src/editor/props/generators/tree/tree-presets';
import { TreeGrower } from 'src/editor/props/generators/tree/tree-grower';
import { TreeSkeleton } from 'src/editor/props/generators/tree/tree-skeleton';
import { PropDefaults } from 'src/editor/props/prop-defaults';
import { PropDocumentFile } from 'src/editor/props/prop-document-file';
import { PropBake } from 'src/editor/props/bake/prop-bake';
import { TreeRandom } from 'src/editor/props/generators/tree/tree-random';
import { TreeCurves } from 'src/editor/props/generators/tree/tree-curves';
import { TreeMeshBuilder } from 'src/editor/props/generators/tree/tree-mesh-builder';
import { TreeTexture } from 'src/editor/props/textures/tree-texture';

function treeDoc(recipe: TreeRecipe = structuredClone(DEFAULT_TREE_RECIPE)): PropDocument {
  return { ...PropDefaults.create('tree'), recipe, variants: 2, lod: { levels: 3, distances: [40, 80] } };
}

describe('tree generator', () => {
  it('is the default for new trees', () => {
    const doc = PropDefaults.create('tree');
    expect(doc.generator).toBe('tree');
    expect((doc.recipe as TreeRecipe).nodes.map((n) => n.kind)).toEqual(['trunk', 'branch', 'branch', 'leaf']);
  });

  it('reads curves and seeds the same way every time', () => {
    expect(TreeCurves.at([[0, 1], [1, 0]], 0.25)).toBeCloseTo(0.75);
    expect(TreeCurves.at([[0.2, 0.5], [1, 1]], 0)).toBe(0.5);
    const a = TreeRandom.seeded(7), b = TreeRandom.seeded(7);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it('grows each function on the branches of the one before', () => {
    const s = TreeGrower.grow(DEFAULT_TREE_RECIPE, 3);
    const levels = new Set(s.branches.map((b) => b.level));
    expect([...levels].sort()).toEqual([0, 1, 2]);
    expect(s.branches.filter((b) => b.level === 1).length).toBeGreaterThan(8);
    expect(s.leaves.length).toBeGreaterThan(20);
    // Without branch functions the leaves grow on the trunk.
    const bare = TreeGrower.grow({ ...DEFAULT_TREE_RECIPE, nodes: [DEFAULT_TREE_RECIPE.nodes[0], DEFAULT_TREE_RECIPE.nodes[3]] }, 3);
    expect(bare.branches.every((b) => b.level === 0)).toBeTrue();
    expect(bare.leaves.length).toBeGreaterThan(0);
  });

  it('bakes a tree about 1 high, lighter at every level, with wind and AO', () => {
    const doc = treeDoc();
    const g = PropBake.geometry(doc);
    expect(g.meshes.length).toBe(6);
    expect(g.footprint.height).toBeGreaterThan(0.8);
    expect(g.footprint.height).toBeLessThan(1.4);
    expect(g.footprint.trunk).toBeGreaterThan(0);
    // Low branches are not its trunk.
    for (const { id, recipe } of TREE_PRESETS) expect(PropBake.geometry(treeDoc(recipe)).footprint.trunk).withContext(id).toBeLessThan(0.1);
    const [l0, l1, l2] = PropBake.stats(g).levels;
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
    const input = PropBake.binInput(treeDoc(recipe), PropBake.geometry(treeDoc(recipe)));
    expect(input.doubleSided).toBeTrue();
    expect(input.alphaCutoff).toBe(0.5);
    const tex = TreeTexture.draw(recipe, 1, 32);
    expect(tex.width).toBe(64);
    // The leaf half has transparent ground and opaque leaves.
    const alphas = new Set<number>();
    for (let y = 0; y < 32; y++) for (let x = 32; x < 64; x++) alphas.add(tex.pixels[(y * 64 + x) * 4 + 3]);
    expect(alphas.has(0)).toBeTrue();
    expect(alphas.has(255)).toBeTrue();
    const clumps = treeDoc({ ...structuredClone(DEFAULT_TREE_RECIPE), leafShape: 'clumps' });
    expect(PropBake.binInput(clumps, PropBake.geometry(clumps)).alphaCutoff).toBe(0);
  });

  it('tells its height, and draws a bare tree solid', () => {
    const of = (id: string) => treeDoc(structuredClone(TREE_PRESETS.find((p) => p.id === id)!.recipe));
    const bush = PropBake.binInput(of('bush'), PropBake.geometry(of('bush')));
    expect(bush.metres).toBe(1.6);
    expect(bush.alphaCutoff).toBe(0.5);
    const dead = PropBake.binInput(of('dead'), PropBake.geometry(of('dead')));
    expect([dead.doubleSided, dead.alphaCutoff]).toEqual([false, 0]);
    const old = PropDocumentFile.from({ category: 'tree', generator: 'tree', recipe: { nodes: [{ kind: 'trunk' }] } }).recipe as TreeRecipe;
    expect([old.height, old.barkKind]).toEqual([9, 'plates']);
  });

  it('round-trips and repairs tree recipes', () => {
    const doc = treeDoc(structuredClone(TREE_PRESETS[1].recipe));
    expect(PropDocumentFile.read(PropDocumentFile.write(doc))).toEqual(doc);
    const p = PropDocumentFile.from({ category: 'tree', generator: 'tree', recipe: { nodes: [{ kind: 'leaf', count: 500 }, { kind: 'bogus' }, { kind: 'branch', angle: -5, lengthCurve: [[1, 2]] }] } });
    const nodes = (p.recipe as TreeRecipe).nodes;
    expect(nodes.map((n) => n.kind)).toEqual(['trunk', 'leaf', 'branch']);
    expect((nodes[1] as any).count).toBe(60);
    expect((nodes[2] as any).angle).toBe(0);
    expect((nodes[2] as any).lengthCurve.length).toBeGreaterThanOrEqual(2);
  });

  it('bakes every preset', () => {
    for (const preset of TREE_PRESETS) {
      const g = PropBake.geometry(treeDoc(structuredClone(preset.recipe)));
      expect(g.meshes.every((m) => m.mesh.indices.length > 0)).withContext(preset.id).toBeTrue();
    }
  });
});

describe('tree clumps', () => {
  const skeleton: TreeSkeleton = {
    branches: [], leaves: [{ at: [0, 0, 0], along: [0, 1, 0], size: 1, turn: 0, rank: 0, wind: 0, phase: 0 }],
  };
  for (const coarseClumps of [false, true]) {
    it(`${coarseClumps ? 'far' : 'near'}: every face looks out and has its share of the texture`, () => {
      const { mesh } = TreeMeshBuilder.build(skeleton, 'clumps', { trunkSides: 6, branchSides: 4, pointStep: 1, minRadius: 0, leafKeep: 1, coarseClumps, sprayCards: 2, sprayRows: 3, frondRows: 3 }, { around: 1, stretch: 1 });
      const p = (i: number) => mesh.positions.slice(i * 3, i * 3 + 3), uv = (i: number) => mesh.uvs.slice(i * 2, i * 2 + 2);
      for (let t = 0; t < mesh.indices.length; t += 3) {
        const [a, b, c] = mesh.indices.slice(t, t + 3);
        const [pa, pb, pc] = [p(a), p(b), p(c)], e = pb.map((x, i) => x - pa[i]), f = pc.map((x, i) => x - pa[i]);
        const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
        expect(n[0] * (pa[0] + pb[0] + pc[0]) + n[1] * (pa[1] + pb[1] + pc[1]) + n[2] * (pa[2] + pb[2] + pc[2])).toBeGreaterThan(0);
        const [ua, ub, uc] = [uv(a), uv(b), uv(c)];
        const area = Math.abs((ub[0] - ua[0]) * (uc[1] - ua[1]) - (uc[0] - ua[0]) * (ub[1] - ua[1])) / 2;
        // The leaf tile is 0.5 wide and 1 high: an even share of its disc is about 0.02 (20 faces) or 0.05 (8).
        expect(area).toBeGreaterThan(0.003);
      }
    });
  }
});
