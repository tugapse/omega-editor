/**
 * The engine's grass kinds (GRASS_PRESETS) as grass recipes, so a grass prop
 * can start from the grass the terrain draws today.
 */
import type { GrassKind } from 'omega-game-engine';
import { DEFAULT_GRASS_RECIPE, GrassRecipe } from '../prop-types';

const hex = (c: [number, number, number]): string =>
  '#' + c.map((v) => Math.round(Math.min(Math.max(v, 0), 1) * 255).toString(16).padStart(2, '0')).join('');

/**
 * The recipe of a grass kind.
 * @param kind An engine grass kind.
 * @returns The recipe (its width from the kind's width over height).
 */
export function grassFromKind(kind: GrassKind): GrassRecipe {
  const t = kind.tuft;
  const d = DEFAULT_GRASS_RECIPE;
  return {
    blades: t.blades ?? d.blades,
    segments: t.segments ?? d.segments,
    spread: t.spread ?? d.spread,
    lean: t.lean ?? d.lean,
    droop: t.droop ?? d.droop,
    bladeWidth: t.bladeWidth ?? d.bladeWidth,
    heightVariation: t.heightVariation ?? d.heightVariation,
    width: kind.height > 0 ? Math.round((kind.width / kind.height) * 100) / 100 : d.width,
    color: hex(kind.color),
    tipShade: kind.tipShade,
    tipColor: hex(kind.tipColor),
    tipAmount: kind.tipAmount,
  };
}
