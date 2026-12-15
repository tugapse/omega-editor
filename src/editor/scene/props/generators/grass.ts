/**
 * The grass generator: one tuft of blades from the engine's grassTuft, about
 * `width` across and 1 tall. Levels of detail keep fewer blades with fewer
 * pieces. The wind data is baked per vertex: the level grows with the height
 * squared (as the engine's grass bends today), the phase is one per blade.
 */
import { grassTuft } from 'omega-game-engine';
import { RawMesh } from '../bake/mesh-bake';
import { GrassRecipe } from '../prop-types';
import { grassTexture } from '../textures/grass-texture';
import { hash2 } from '../textures/texture-noise';
import { GeometryRequest, PropGenerator } from './generator';

const VARIANT_STEP = 13;

/** Blades and pieces per blade at a level of detail. */
export function tuftAt(recipe: GrassRecipe, lod: number): { blades: number; segments: number } {
  return {
    blades: Math.max(1, Math.round(recipe.blades * Math.pow(0.65, lod))),
    segments: Math.max(2, Math.round(recipe.segments) - lod),
  };
}

function rawTuft(recipe: GrassRecipe, r: GeometryRequest): RawMesh {
  const { blades, segments } = tuftAt(recipe, r.lod);
  const m = grassTuft({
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

export const GRASS_GENERATOR: PropGenerator<'grass'> = {
  id: 'grass',
  categories: ['grass'],
  doubleSided: () => true,
  geometry(recipe, request) {
    return rawTuft(recipe, request);
  },
  extra(recipe, request) {
    // grassTuft writes each blade's corners together: two a piece and one at the tip.
    const perBlade = tuftAt(recipe, request.lod).segments * 2 + 1;
    const seed = request.seed + request.variant * VARIANT_STEP;
    return (p, _n, uv, index) => {
      const blade = Math.floor(index / perBlade);
      const v = uv[1];
      return { tint: 0.5, windLevel: v * v, windPhase: hash2(blade, 7, seed), ao: 0.72 + 0.28 * Math.min(p[1], 1) };
    };
  },
  texture(recipe, seed) {
    return grassTexture(recipe, seed);
  },
  parts() {
    return [{ id: 'blade', rect: [0, 0, 1, 1], upright: true, repeat: 'none', defaultRepeat: 1, holes: true }];
  },
  rooting(_recipe, height) {
    return { trunk: 0, sink: height * 0.03 };
  },
};
