import { DEFAULT_TREE_RECIPE } from 'src/editor/props/prop-types';
import { TreeGrower } from 'src/editor/props/generators/tree/tree-grower';
import { TREE_DETAIL, TreeMeshBuilder } from 'src/editor/props/generators/tree/tree-mesh-builder';
import { BARK_GUTTER, BarkUvs } from 'src/editor/props/generators/tree/bark-uvs';
import { BarkTexture } from 'src/editor/props/textures/bark-texture';

const skeleton = TreeGrower.grow(DEFAULT_TREE_RECIPE, 3);
/** A tile's width in the atlas. */
const TILE = 0.5 - BARK_GUTTER;

/** Height over width of the bark's texture on each face of a branch, 1 for a square. */
function proportions(level: number, around: number, stretch: number): number[] {
  const branch = skeleton.branches.find((b) => b.level === level)!;
  const { mesh } = TreeMeshBuilder.build({ branches: [skeleton.branches[0], ...(level ? [branch] : [])], leaves: [] }, 'clumps', { ...TREE_DETAIL[0], trunkSides: 24, branchSides: 24 }, { around, stretch });
  const out: number[] = [];
  for (let t = 0; t < mesh.indices.length; t += 6) {
    const [a, b, c] = mesh.indices.slice(t, t + 3);
    const length = (i: number, j: number) => Math.hypot(...[0, 1, 2].map((k) => mesh.positions[i * 3 + k] - mesh.positions[j * 3 + k]));
    const across = length(a, b) / (Math.abs(mesh.uvs[b * 2] - mesh.uvs[a * 2]) / TILE);
    const up = length(a, c) / Math.abs(mesh.uvs[c * 2 + 1] - mesh.uvs[a * 2 + 1]);
    out.push(up / across);
  }
  return out.sort((x, y) => x - y);
}
const middle = (v: number[]): number => v[Math.floor(v.length / 2)];

describe('bark on branches', () => {
  it('keeps its proportions on the trunk and on branches, and stretches when asked', () => {
    for (const level of [0, 1]) {
      expect(middle(proportions(level, 2, 1))).withContext(`level ${level}`).toBeCloseTo(1, 0);
      expect(middle(proportions(level, 2, 3)) / middle(proportions(level, 2, 1))).toBeCloseTo(3, 1);
    }
  });

  it('goes round a whole number of times, fewer on thin branches', () => {
    const [trunk] = skeleton.branches, twig = skeleton.branches.find((b) => b.level === 2)!;
    const tiling = { around: 4, stretch: 1 };
    expect(BarkUvs.tilesAround(trunk, trunk.radii[0], tiling)).toBe(4);
    expect(BarkUvs.tilesAround(twig, trunk.radii[0], tiling)).toBe(1);
    const columns = BarkUvs.columns(10, 4);
    expect(columns.length).toBe(4 * 4);
    expect(columns[0].angle).toBe(0);
    expect(columns[columns.length - 1].angle).toBeCloseTo(Math.PI * 2);
    // One tile ends where the next starts.
    expect(columns[3].angle).toBeCloseTo(columns[4].angle);
    expect(columns[3].u - columns[4].u).toBeCloseTo(TILE);
  });

  it('is in the same place at every level of detail', () => {
    const only = { branches: [skeleton.branches[0]], leaves: [] }, bark = { around: 2, stretch: 1 };
    const tops = TREE_DETAIL.map((d) => TreeMeshBuilder.build(only, 'clumps', d, bark).mesh.uvs.at(-1)!);
    for (const v of tops) expect(v).toBeCloseTo(tops[0], 5);
  });

  it('is drawn joining itself on every side', () => {
    for (let i = 0; i < 20; i++) {
      const k = i / 20;
      expect(BarkTexture.shade(0, k, 5)).toBeCloseTo(BarkTexture.shade(1, k, 5), 5);
      expect(BarkTexture.shade(k, 0, 5)).toBeCloseTo(BarkTexture.shade(k, 1, 5), 5);
    }
  });
});
