/**
 * The grass generator: one tuft of blades from the engine's GrassTiles.tuft, about
 * `width` across and 1 tall. Levels of detail keep fewer blades with fewer
 * pieces. The wind data is baked per vertex: the level grows with the height
 * squared (as the engine's grass bends today), the phase is one per blade.
 */
import { GrassTiles } from 'omega-game-engine';
import { RawMesh, ExtraFn } from '../bake/mesh-bake';
import { GrassRecipe, PropCategory } from '../prop-types';
import { TexturePixels, TextureNoise } from '../textures/texture-noise';
import { GeometryRequest, PropGenerator } from './generator';
import { TexturePart } from '../textures/texture-parts';
import { GrassTexture } from '../textures/grass-texture';

const VARIANT_STEP = 13;

/** Makes tufts of grass. */
export class GrassGenerator implements PropGenerator<'grass'> {
  readonly id = 'grass' as const;
  readonly categories: readonly PropCategory[] = ['grass'];

  doubleSided(): boolean {
    return true;
  }

  geometry(recipe: GrassRecipe, request: GeometryRequest): RawMesh {
    return this.rawTuft(recipe, request);
  }

  extra(recipe: GrassRecipe, request: GeometryRequest): ExtraFn {
    // GrassTiles.tuft writes each blade's corners together: two a piece and one at the tip.
    const perBlade = GrassGenerator.tuftAt(recipe, request.lod).segments * 2 + 1;
    const seed = request.seed + request.variant * VARIANT_STEP;
    return (p, _n, uv, index) => {
      const blade = Math.floor(index / perBlade);
      const v = uv[1];
      return { tint: 0.5, windLevel: v * v, windPhase: TextureNoise.hash(blade, 7, seed), ao: 0.72 + 0.28 * Math.min(p[1], 1) };
    };
  }

  texture(recipe: GrassRecipe, seed: number): TexturePixels {
    return GrassTexture.draw(recipe, seed);
  }

  parts(): TexturePart[] {
    return [{ id: 'blade', rect: [0, 0, 1, 1], upright: true, repeat: 'none', defaultRepeat: 1, holes: true }];
  }

  rooting(_recipe: GrassRecipe, height: number): { trunk: number; sink: number } {
    return { trunk: 0, sink: height * 0.03 };
  }

  /** Blades and pieces per blade at a level of detail. */
  static tuftAt(recipe: GrassRecipe, lod: number): { blades: number; segments: number } {
    return {
      blades: Math.max(1, Math.round(recipe.blades * Math.pow(0.65, lod))),
      segments: Math.max(2, Math.round(recipe.segments) - lod),
    };
  }

  private rawTuft(recipe: GrassRecipe, r: GeometryRequest): RawMesh {
    const { blades, segments } = GrassGenerator.tuftAt(recipe, r.lod);
    const m = GrassTiles.tuft({
      blades, segments, seed: r.seed + r.variant * VARIANT_STEP,
      spread: recipe.spread, lean: recipe.lean, droop: recipe.droop, bladeWidth: recipe.bladeWidth, heightVariation: recipe.heightVariation,
    });
    // Tuft units reach about 1 from the middle: half the width across.
    const half = Math.max(0.05, recipe.width) / 2;
    const positions: number[] = [];
    const normals: number[] = [];
    const uvs: number[] = [];
    for (const p of m.vertices) positions.push(p[0] * half, p[1], p[2] * half);
    for (const n of m.normals) normals.push(n[0], n[1], n[2]);
    for (const t of m.uvs) uvs.push(t[0], t[1]);
    return { positions, normals, uvs, indices: [...m.indices] };
  }
}
