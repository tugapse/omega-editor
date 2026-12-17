/**
 * The rock generator (stones and rocks): the engine's RockMesh.create, squashed, its
 * levels of detail from fewer subdivisions of the same noise, box-unwrapped
 * onto the generated texture. Upward faces go to the moss tile.
 */
import { RockMesh } from 'omega-game-engine';
import { RawMesh, ExtraFn, MeshBake } from '../bake/mesh-bake';
import { RockRecipe, PropCategory } from '../prop-types';
import { TexturePart } from '../textures/texture-parts';
import { GeometryRequest, PropGenerator } from './generator';
import { TexturePixels } from '../textures/texture-noise';
import { RockTexture } from '../textures/rock-texture';

/** Seeds of variants are this far apart, as in the engine's RockMesh.variants. */
const VARIANT_STEP = 13;

/** Makes stones and rocks. */
export class RockGenerator implements PropGenerator<'rock'> {
  readonly id = 'rock' as const;
  readonly categories: readonly PropCategory[] = ['stone', 'rock'];

  doubleSided(): boolean {
    return false;
  }

  geometry(recipe: RockRecipe, request: GeometryRequest): RawMesh {
    const atlas = request.generatedAtlas && recipe.moss > 0;
    const mossFrom = 1 - recipe.moss * 0.9;
    // Unwrapped before it is stretched, so the texture stretches with it instead of running off its edge.
    return this.stretchX(MeshBake.boxUnwrap(this.raw(recipe, request), (n) => (atlas && n[1] > mossFrom ? 1 : 0), atlas ? 2 : 1), recipe.stretch);
  }

  extra(recipe: RockRecipe): ExtraFn {
    const height = Math.max(0.05, recipe.squash);
    // Darker low down (where it meets the ground) and on faces turned down.
    return (p, n) => {
      const up = Math.min(Math.max(p[1] / (height * 0.45), 0), 1);
      const ao = (0.55 + 0.45 * up * up * (3 - 2 * up)) * (0.82 + 0.18 * (n[1] * 0.5 + 0.5));
      return { tint: 0.5, windLevel: 0, windPhase: 0, ao };
    };
  }

  texture(recipe: RockRecipe, seed: number): TexturePixels {
    return RockTexture.draw(recipe, seed);
  }

  parts(recipe: RockRecipe): TexturePart[] {
    const stone: TexturePart = { id: 'stone', rect: [0, 0, 1, 1], upright: true, repeat: 'both', defaultRepeat: 1, holes: false };
    if (recipe.moss <= 0) return [stone];
    return [{ ...stone, rect: [0, 0, 0.5, 1] }, { ...stone, id: 'moss', rect: [0.5, 0, 1, 1] }];
  }

  rooting(_recipe: RockRecipe, height: number): { trunk: number; sink: number } {
    return { trunk: 0, sink: height * 0.06 };
  }

  /**
   * Subdivisions of a level of detail: one fewer per level, never below 0.
   * @param recipe The recipe.
   * @param lod The level.
   */
  static detail(recipe: RockRecipe, lod: number): number {
    return Math.max(0, Math.round(recipe.detail) - lod);
  }

  private raw(recipe: RockRecipe, r: GeometryRequest): RawMesh {
    const m = RockMesh.create({
      seed: r.seed + r.variant * VARIANT_STEP,
      detail: RockGenerator.detail(recipe, r.lod),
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

  /** Longer along x by `stretch`; the normals turn the other way. */
  private stretchX(mesh: RawMesh, stretch: number): RawMesh {
    const s = Math.max(1, stretch || 1);
    if (s === 1) return mesh;
    for (let i = 0; i < mesh.positions.length; i += 3) {
      mesh.positions[i] *= s;
      const x = mesh.normals[i] / s, y = mesh.normals[i + 1], z = mesh.normals[i + 2];
      const l = Math.hypot(x, y, z) || 1;
      mesh.normals[i] = x / l;
      mesh.normals[i + 1] = y / l;
      mesh.normals[i + 2] = z / l;
    }
    return mesh;
  }
}
