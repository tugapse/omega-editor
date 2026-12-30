/**
 * What a prop generator gives the bake. Generators live only in the editor:
 * the engine reads their baked output, never a recipe.
 */
import { ExtraFn, RawMesh } from '../bake/mesh-bake';
import { BakedMesh } from '../format/prop-vertices';
import { ModelSources } from '../models/model-reader';
import { GeneratorId, GeneratorRecipes, PropCategory } from '../prop-types';
import { TexturePart } from '../textures/texture-parts';
import { TexturePixels } from '../textures/texture-noise';

/** How the bake asks for geometry. */
export interface GeometryRequest {
  seed: number;
  variant: number;
  lod: number;
  /** How many variants there are: they share the texture. */
  variants: number;
  /** True when the parts share an atlas; false with one image over the whole prop (one tile). */
  generatedAtlas: boolean;
  /** Model files already loaded, for generators that read them. */
  sources: ModelSources;
}

/** How the textures are asked for. */
export interface TextureRequest {
  /** How many variants share them. */
  variants: number;
  /** Texels across the place of one variant, for the generators that can draw it at any size. */
  size: number;
  /** Only this variant's place, the rest left plain: enough to look at it. */
  only?: number;
}

export interface PropGenerator<G extends GeneratorId = GeneratorId> {
  id: G;
  /** Categories that can use it. */
  categories: readonly PropCategory[];
  /** Its uvs go past the top and bottom of the texture, which repeats there. */
  repeatsUp?: boolean;
  /** Thin surfaces seen from both sides (blades, leaves): the engine draws them without culling. */
  doubleSided(recipe: GeneratorRecipes[G]): boolean;
  /** Alpha below which the albedo is cut out (leaf cards); absent: opaque. */
  alphaCutoff?(recipe: GeneratorRecipes[G]): number;
  /** Height in metres at size 1, when the recipe tells it. */
  metres?(recipe: GeneratorRecipes[G]): number;
  /** Its average colour (sRGB, 0 to 1), when what is around it takes it. */
  tint?(recipe: GeneratorRecipes[G]): [number, number, number];
  /** How many variants the recipe makes, when the recipe decides it (otherwise the document's count). */
  variants?(recipe: GeneratorRecipes[G]): number;
  /**
   * The geometry of one variant at one level of detail, in prop units
   * (about 1 across, the bottom at y = 0), with uvs into the albedo.
   */
  geometry(recipe: GeneratorRecipes[G], request: GeometryRequest): RawMesh;
  /** Extra values per vertex (tint, wind, AO) of a mesh made by `geometry`. */
  extra(recipe: GeneratorRecipes[G], request: GeometryRequest, mesh: RawMesh): ExtraFn;
  /** The generated albedo. */
  texture(recipe: GeneratorRecipes[G], seed: number, sources: ModelSources, request: TextureRequest): TexturePixels;
  /** The relief of the generated albedo as a normal map laid out like it, at any size. */
  relief?(recipe: GeneratorRecipes[G], seed: number, request: TextureRequest): TexturePixels;
  /** Draws the textures beside the page, for the ones that take long: `texture` and `relief` then have them ready. */
  prepare?(recipe: GeneratorRecipes[G], seed: number, request: TextureRequest): Promise<void>;
  /** Texels across one variant's place in the baked texture, when it is drawn at the size asked for. */
  textureSize?(recipe: GeneratorRecipes[G], variants: number): number;
  /** The parts images can be given to, and where each is in the texture `texture` makes. */
  parts(recipe: GeneratorRecipes[G], sources: ModelSources): TexturePart[];
  /** Trunk radius and how deep it is planted, in prop units, from the measured height (and the finest meshes, one a variant, grown from `seed`). */
  rooting(recipe: GeneratorRecipes[G], height: number, meshes: BakedMesh[], seed: number): { trunk: number; sink: number };
}
