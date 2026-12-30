/**
 * The tree generator: a stack of functions (trunk, branches, leaves), grown
 * into a skeleton and built as bark tubes and leaf clumps or cards on one
 * atlas. The tree is 1 high (prop units); levels of detail drop points, thin
 * branches and leaves from the same skeleton.
 */
import { RawMesh, ExtraFn } from '../bake/mesh-bake';
import { BakedMesh } from '../format/prop-vertices';
import { TreeRecipe, PropCategory } from '../prop-types';
import { PropGenerator, GeometryRequest } from './generator';
import { TREE_DETAIL, TreeMeshBuilder } from './tree/tree-mesh-builder';
import { TexturePixels } from '../textures/texture-noise';
import { TexturePart } from '../textures/texture-parts';
import { BARK_GUTTER } from './tree/bark-uvs';
import { TreeGrower } from './tree/tree-grower';
import { TreeBranches } from './tree/tree-skeleton';
import { TreeTexture } from '../textures/tree-texture';

/** Seeds of variants are this far apart. */
const VARIANT_STEP = 101;

/** Where the trunk is measured, in tree heights: above the roots, which players walk over. */
const TRUNK_HEIGHT = 0.15;

/** Wind, phase, AO and tint per vertex of the meshes this generator made. */
const EXTRAS = new WeakMap<RawMesh, Float32Array>();

/** Alpha below which leaf cards are cut out. */
export const LEAF_CUTOFF = 0.5;

/** Grows trees. */
export class TreeGenerator implements PropGenerator<'tree'> {
  readonly id = 'tree' as const;
  readonly categories: readonly PropCategory[] = ['tree'];
  /** The bark repeats up the branches. */
  readonly repeatsUp = true;

  doubleSided(recipe: TreeRecipe): boolean {
    return TreeGenerator.cutOut(recipe);
  }

  alphaCutoff(recipe: TreeRecipe): number {
    return TreeGenerator.cutOut(recipe) ? LEAF_CUTOFF : 0;
  }

  metres(recipe: TreeRecipe): number {
    return recipe.height;
  }

  /** Whether it has leaves cut out of the texture; a bare tree has none. */
  private static cutOut(recipe: TreeRecipe): boolean {
    return recipe.leafShape !== 'clumps' && recipe.nodes.some((n) => n.kind === 'leaf');
  }

  geometry(recipe: TreeRecipe, request: GeometryRequest): RawMesh {
    const skeleton = TreeGrower.grow(recipe, request.seed + request.variant * VARIANT_STEP);
    const detail = TREE_DETAIL[Math.min(request.lod, TREE_DETAIL.length - 1)];
    const { mesh, extra } = TreeMeshBuilder.build(skeleton, recipe.leafShape, detail, { around: recipe.barkRepeat, stretch: recipe.barkStretch });
    EXTRAS.set(mesh, extra);
    return mesh;
  }

  extra(_recipe: TreeRecipe, _request: GeometryRequest, mesh: RawMesh): ExtraFn {
    const extra = EXTRAS.get(mesh);
    return (_p, _n, _uv, i) => ({
      tint: extra ? extra[i * 4 + 3] : 0.5,
      windLevel: extra ? extra[i * 4] : 0,
      windPhase: extra ? extra[i * 4 + 1] : 0,
      ao: extra ? extra[i * 4 + 2] : 1,
    });
  }

  texture(recipe: TreeRecipe, seed: number): TexturePixels {
    return TreeTexture.draw(recipe, seed);
  }

  relief(recipe: TreeRecipe, seed: number): TexturePixels {
    return TreeTexture.relief(recipe.barkKind, seed);
  }

  parts(recipe: TreeRecipe): TexturePart[] {
    return [
      { id: 'bark', rect: [0, 0, 0.5, 1], upright: true, repeat: 'none', defaultRepeat: 1, holes: false, gutter: BARK_GUTTER, relief: true },
      { id: 'leaves', rect: [0.5, 0, 1, 1], upright: false, repeat: 'none', defaultRepeat: 1, holes: recipe.leafShape !== 'clumps' },
    ];
  }

  rooting(recipe: TreeRecipe, height: number, meshes: BakedMesh[], seed: number): { trunk: number; sink: number } {
    // From the skeleton: low branches and leaves are at the same height in the meshes.
    const trunks = meshes.map((_, variant) => TreeBranches.trunkReach(TreeGrower.grow(recipe, seed + variant * VARIANT_STEP), height * TRUNK_HEIGHT));
    return { trunk: Math.max(0, ...trunks), sink: height * 0.02 };
  }
}
