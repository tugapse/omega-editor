/** Starting points for the grass generator: the terrain's own kinds, and some with more than blades. */
import { GRASS_PRESETS, GrassKind } from 'omega-game-engine';
import { DEFAULT_GRASS_RECIPE, GrassRecipe, NO_HEADS } from '../../prop-types';

export type GrassKindId = 'meadow' | 'tall' | 'lawn' | 'dry' | 'rushes' | 'moss' | 'autumn' | 'clover' | 'flowers';

/** A grass to start from. */
export interface GrassStart {
  id: GrassKindId;
  recipe: GrassRecipe;
}

const round = (v: number) => Math.round(v * 1000) / 1000;
const hex = (c: readonly number[]) => '#' + c.map((v) => Math.round(Math.min(Math.max(v, 0), 1) * 255).toString(16).padStart(2, '0')).join('');

export class GrassKinds {
  /** The recipe of a kind of the terrain. */
  static recipe(kind: GrassKind): GrassRecipe {
    const { tuft } = kind, d = DEFAULT_GRASS_RECIPE;
    return {
      height: kind.height, width: round(kind.width * 2), blade: round(kind.blade ?? (tuft.bladeWidth ?? 0.14) * kind.width * 2),
      blades: tuft.blades ?? d.blades, segments: tuft.segments ?? d.segments, spread: tuft.spread ?? d.spread, lean: tuft.lean ?? d.lean, droop: tuft.droop ?? d.droop,
      heightVariation: tuft.heightVariation ?? d.heightVariation, color: hex(kind.color), tipShade: kind.tipShade, tipColor: hex(kind.tipColor), tipAmount: kind.tipAmount,
      dry: kind.dry ?? 0.07, heads: { ...NO_HEADS },
    };
  }

  /** The kind a recipe was started from, by what its simple settings leave alone; null when it is none of them. */
  static of(recipe: GrassRecipe): GrassStart | null {
    const own = GrassKinds.traits(recipe);
    return GRASS_STARTS.find((s) => GrassKinds.traits(s.recipe) === own) ?? null;
  }

  /** Whether it is a kind as it comes, with no changes to lose. */
  static isUntouched(recipe: GrassRecipe): boolean {
    const text = JSON.stringify(recipe);
    return GRASS_STARTS.some((s) => JSON.stringify(s.recipe) === text);
  }

  private static traits(r: GrassRecipe): string {
    return [r.segments, r.spread, r.lean, r.droop, r.heightVariation, r.tipShade, r.tipAmount].join();
  }
}

const own = (name: string) => GrassKinds.recipe(GRASS_PRESETS.find((k) => k.name === name)!);
const meadow = own('Meadow'), dry = own('Dry');

/** In the order they are offered. */
export const GRASS_STARTS: readonly GrassStart[] = [
  { id: 'meadow', recipe: meadow },
  { id: 'tall', recipe: { ...meadow, height: 0.75, width: 0.8, blade: 0.014, blades: 13, spread: 0.8, lean: 0.6, droop: 0.4, color: '#50722c', tipColor: '#93a052', dry: 0.12, heads: { kind: 'ears', count: 3, size: 0.12, color: '#a08c58' } } },
  // Low ones need more blades to cover the same ground.
  { id: 'lawn', recipe: { ...own('Lawn'), blades: 32 } },
  { id: 'dry', recipe: { ...dry, heads: { kind: 'ears', count: 3, size: 0.1, color: '#b89f6a' } } },
  { id: 'rushes', recipe: own('Rushes') },
  { id: 'moss', recipe: { ...own('Moss'), blades: 26 } },
  { id: 'autumn', recipe: own('Autumn') },
  { id: 'clover', recipe: { ...own('Lawn'), height: 0.12, width: 0.66, blades: 8, segments: 3, spread: 0.95, lean: 0.6, droop: 0.2, color: '#4a7430', tipColor: '#6f9a44', heads: { kind: 'clover', count: 28, size: 0.048, color: '#5d8a34' } } },
  { id: 'flowers', recipe: { ...meadow, height: 0.4, width: 0.62, blade: 0.012, blades: 12, spread: 0.9, lean: 0.65, droop: 0.3, dry: 0.03, heads: { kind: 'flowers', count: 4, size: 0.042, color: '#f4f1e6' } } },
];
