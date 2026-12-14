/**
 * What a prop generator gives the bake. Generators live only in the editor:
 * the engine reads their baked output, never a recipe.
 */
import { ExtraFn, RawMesh } from '../bake/mesh-bake';
import { GeneratorId, GeneratorRecipes, PropCategory } from '../prop-types';
import { TexturePixels } from '../textures/texture-noise';

/** How the bake asks for geometry. */
export interface GeometryRequest {
  seed: number;
  variant: number;
  lod: number;
  /** True when the albedo is the generated atlas; false with a provided PNG (one tile). */
  generatedAtlas: boolean;
}

export interface PropGenerator<G extends GeneratorId = GeneratorId> {
  id: G;
  /** Categories that can use it. */
  categories: readonly PropCategory[];
  /** Thin surfaces seen from both sides (blades, leaves): the engine draws them without culling. */
  doubleSided: boolean;
  /**
   * The geometry of one variant at one level of detail, in prop units
   * (about 1 across, the bottom at y = 0), with uvs into the albedo.
   */
  geometry(recipe: GeneratorRecipes[G], request: GeometryRequest): RawMesh;
  /** Extra values per vertex (tint, wind, AO). */
  extra(recipe: GeneratorRecipes[G], request: GeometryRequest): ExtraFn;
  /** The generated albedo. */
  texture(recipe: GeneratorRecipes[G], seed: number): TexturePixels;
  /** Trunk radius and how deep it is planted, in prop units, from the measured height. */
  rooting(recipe: GeneratorRecipes[G], height: number): { trunk: number; sink: number };
}
