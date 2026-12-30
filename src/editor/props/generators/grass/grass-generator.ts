/**
 * The grass generator: one tuft, of the same blades as the engine's own grass
 * (GrassBlades) and, on some, stems with ears, flowers or clover leaves. It is
 * about 1 tall. Levels of detail keep fewer blades, wider, with fewer pieces.
 * Each vertex has how far up its blade it is, squared, as its wind level: the
 * wind bends it by that, and the ground's colour ends there.
 */
import { BLADE_LEVELS, BladeLevel, GrassBlades } from 'omega-game-engine';
import { ExtraFn, RawMesh } from '../../bake/mesh-bake';
import { GrassHeadKind, GrassRecipe, PropCategory } from '../../prop-types';
import { GrassTexture } from '../../textures/grass/grass-texture';
import { TextureNoise, TexturePixels } from '../../textures/texture-noise';
import { TexturePart } from '../../textures/texture-parts';
import { GeometryRequest, PropGenerator } from '../generator';
import { BLADE_COLUMNS, DRY_COLUMN, GrassAtlas } from './grass-atlas';
import { GrassHeads } from './grass-heads';
import { GrassMesh } from './grass-mesh';

const VARIANT_STEP = 13;
/** How tall the blades are under what the stems carry. */
const UNDER: Record<GrassHeadKind, number> = { none: 1, ears: 0.8, flowers: 0.7, clover: 0.9 };

/** Makes tufts of grass. */
export class GrassGenerator implements PropGenerator<'grass'> {
  readonly id = 'grass' as const;
  readonly categories: readonly PropCategory[] = ['grass'];

  doubleSided(): boolean {
    return true;
  }

  alphaCutoff(recipe: GrassRecipe): number {
    return GrassAtlas.hasHeads(recipe) ? 0.5 : 0;
  }

  metres(recipe: GrassRecipe): number {
    return recipe.height;
  }

  tint(recipe: GrassRecipe): [number, number, number] {
    return GrassTexture.mean(recipe);
  }

  geometry(recipe: GrassRecipe, request: GeometryRequest): RawMesh {
    const mesh = new GrassMesh(), level = GrassGenerator.level(recipe, request.lod), seed = request.seed + request.variant * VARIANT_STEP, whole = !request.generatedAtlas;
    const shade = (up: number) => 1 - recipe.tipShade * (1 - GrassTexture.smooth(0, 0.6, up));
    if (recipe.blades > 0) GrassGenerator.blades(mesh, recipe, level, seed, shade, whole);
    if (GrassAtlas.hasHeads(recipe)) GrassHeads.add(mesh, recipe, { seed, level, shade, whole });
    return mesh;
  }

  extra(_recipe: GrassRecipe, _request: GeometryRequest, mesh: RawMesh): ExtraFn {
    const { extras } = mesh as GrassMesh;
    return (_p, _n, _uv, index) => extras[index];
  }

  texture(recipe: GrassRecipe, seed: number): TexturePixels {
    return GrassTexture.draw(recipe, seed);
  }

  parts(recipe: GrassRecipe): TexturePart[] {
    const blade: TexturePart = { id: 'blade', rect: GrassAtlas.blades(recipe), upright: true, repeat: 'none', defaultRepeat: 1, across: BLADE_COLUMNS, holes: true };
    return GrassAtlas.hasHeads(recipe) ? [blade, { id: 'head', rect: GrassAtlas.head, upright: true, repeat: 'none', defaultRepeat: 1, holes: true }] : [blade];
  }

  rooting(_recipe: GrassRecipe, height: number): { trunk: number; sink: number } {
    return { trunk: 0, sink: height * 0.03 };
  }

  /** What a level of detail keeps; the finest one has all the pieces asked for. */
  static level(recipe: GrassRecipe, lod: number): BladeLevel {
    const level = BLADE_LEVELS[Math.min(lod, BLADE_LEVELS.length - 1)];
    return lod ? level : { ...level, segments: Math.round(recipe.segments) };
  }

  private static blades(mesh: GrassMesh, recipe: GrassRecipe, level: BladeLevel, seed: number, shade: (up: number) => number, whole: boolean): void {
    const { blades, segments, spread, lean, droop, heightVariation, width, height, blade, dry } = recipe;
    const tuft = GrassBlades.tuft({ blades, segments, seed, spread, lean, droop, heightVariation, bladeWidth: 0 }, blade / width, level);
    // Its reach from the middle is 1, and so is its height.
    const reach = width / 2 / height, tall = GrassAtlas.hasHeads(recipe) ? UNDER[recipe.heads.kind] : 1;
    tuft.vertices.forEach((p, i) => {
      const [u, up] = tuft.uvs[i], n = tuft.normals[i], id = Math.floor(u), own = TextureNoise.hash(id, 7, seed);
      const column = TextureNoise.hash(id, 23, seed) < dry ? DRY_COLUMN : Math.floor(TextureNoise.hash(id, 41, seed) * DRY_COLUMN);
      mesh.vertex([p[0] * reach, p[1] * tall, p[2] * reach], [n[0], n[1], n[2]], [GrassAtlas.bladeU(recipe, column, u - id, whole), up], { tint: 0.44 + 0.12 * own, windLevel: up * up, windPhase: own, ao: shade(up) });
    });
    mesh.indices.push(...tuft.indices);
  }
}
