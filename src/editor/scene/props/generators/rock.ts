/**
 * The rock generator (stones and rocks): the engine's rockMesh, squashed, its
 * levels of detail from fewer subdivisions of the same noise, box-unwrapped
 * onto the generated texture. Upward faces go to the moss tile.
 */
import { rockMesh } from 'omega-game-engine';
import { RawMesh, boxUnwrap } from '../bake/mesh-bake';
import { RockRecipe } from '../prop-types';
import { rockTexture } from '../textures/rock-texture';
import { GeometryRequest, PropGenerator } from './generator';

/** Seeds of variants are this far apart, as in the engine's rockVariants. */
const VARIANT_STEP = 13;

/**
 * Subdivisions of a level of detail: one fewer per level, never below 0.
 * @param recipe The recipe.
 * @param lod The level.
 */
export function rockDetail(recipe: RockRecipe, lod: number): number {
  return Math.max(0, Math.round(recipe.detail) - lod);
}

function rawRock(recipe: RockRecipe, r: GeometryRequest): RawMesh {
  const m = rockMesh({
    seed: r.seed + r.variant * VARIANT_STEP,
    detail: rockDetail(recipe, r.lod),
    lumps: recipe.lumps,
    chips: recipe.chips,
    flatBottom: recipe.flatBottom,
    faceted: recipe.faceted,
  });
  const squash = Math.max(0.05, recipe.squash);
  const positions: number[] = [];
  const normals: number[] = [];
  for (const p of m.vertices) positions.push(p[0], p[1] * squash, p[2]);
  // Squashing y stretches the normal's y the other way.
  for (const n of m.normals) {
    const x = n[0], y = n[1] / squash, z = n[2];
    const l = Math.hypot(x, y, z) || 1;
    normals.push(x / l, y / l, z / l);
  }
  return { positions, normals, uvs: [], indices: [...m.indices] };
}

export const ROCK_GENERATOR: PropGenerator<'rock'> = {
  id: 'rock',
  categories: ['stone', 'rock'],
  geometry(recipe, request) {
    const atlas = request.generatedAtlas && recipe.moss > 0;
    const mossFrom = 1 - recipe.moss * 0.9;
    return boxUnwrap(rawRock(recipe, request), (n) => (atlas && n[1] > mossFrom ? 1 : 0), atlas ? 2 : 1);
  },
  extra(recipe) {
    const height = Math.max(0.05, recipe.squash);
    // Darker low down (where it meets the ground) and on faces turned down.
    return (p, n) => {
      const up = Math.min(Math.max(p[1] / (height * 0.45), 0), 1);
      const ao = (0.55 + 0.45 * up * up * (3 - 2 * up)) * (0.82 + 0.18 * (n[1] * 0.5 + 0.5));
      return { tint: 0.5, windLevel: 0, windPhase: 0, ao };
    };
  },
  texture(recipe, seed) {
    return rockTexture(recipe, seed);
  },
  rooting(_recipe, height) {
    return { trunk: 0, sink: height * 0.06 };
  },
};
