/**
 * The tree generator: a stack of functions (trunk, branches, leaves), grown
 * into a skeleton and built as bark tubes and leaf clumps or cards on one
 * atlas. The tree is 1 high (prop units); levels of detail drop points, thin
 * branches and leaves from the same skeleton.
 */
import { RawMesh } from '../bake/mesh-bake';
import { VERTEX_FLOATS } from '../format/prop-vertex';
import { TreeRecipe } from '../prop-types';
import { treeTexture } from '../textures/tree-texture';
import { PropGenerator } from './generator';
import { TREE_DETAIL, treeMesh } from './tree/tree-mesh';
import { growTree } from './tree/tree-skeleton';

/** Seeds of variants are this far apart. */
const VARIANT_STEP = 101;

/** Wind, phase and AO per vertex of the meshes this generator made. */
const EXTRAS = new WeakMap<RawMesh, Float32Array>();

/** Alpha below which leaf cards are cut out. */
export const LEAF_CUTOFF = 0.5;

export const TREE_GENERATOR: PropGenerator<'tree'> = {
  id: 'tree',
  categories: ['tree'],
  doubleSided: (recipe) => recipe.leafShape === 'cards',
  alphaCutoff: (recipe) => (recipe.leafShape === 'cards' ? LEAF_CUTOFF : 0),
  geometry(recipe: TreeRecipe, request) {
    const skeleton = growTree(recipe, request.seed + request.variant * VARIANT_STEP);
    const detail = TREE_DETAIL[Math.min(request.lod, TREE_DETAIL.length - 1)];
    const { mesh, extra } = treeMesh(skeleton, recipe.leafShape, detail);
    EXTRAS.set(mesh, extra);
    return mesh;
  },
  extra(_recipe, _request, mesh) {
    const extra = EXTRAS.get(mesh);
    return (_p, _n, _uv, i) => ({
      tint: 0.5,
      windLevel: extra ? extra[i * 3] : 0,
      windPhase: extra ? extra[i * 3 + 1] : 0,
      ao: extra ? extra[i * 3 + 2] : 1,
    });
  },
  texture(recipe, seed) {
    return treeTexture(recipe, seed);
  },
  parts(recipe) {
    return [
      // The bark goes once round and up the whole branch: without repeating it would be stretched long.
      { id: 'bark', rect: [0, 0, 0.5, 1], upright: true, repeat: 'along', defaultRepeat: 4, holes: false },
      { id: 'leaves', rect: [0.5, 0, 1, 1], upright: false, repeat: 'none', defaultRepeat: 1, holes: recipe.leafShape === 'cards' },
    ];
  },
  rooting(recipe, height, meshes) {
    const trunk = recipe.nodes[0]?.kind === 'trunk' ? recipe.nodes[0].radius : 0;
    // The trunk's radius at the foot, without the root flare (players walk over the roots).
    let measured = 0;
    for (const m of meshes) {
      for (let o = 0; o < m.vertices.length; o += VERTEX_FLOATS) {
        const y = m.vertices[o + 1];
        if (y > height * 0.12 && y < height * 0.18) measured = Math.max(measured, Math.hypot(m.vertices[o], m.vertices[o + 2]));
      }
    }
    return { trunk: measured || trunk, sink: height * 0.02 };
  },
};
