/** Stones and rocks to start from. */
import { DEFAULT_ROCK_RECIPE, PropCategory, RockRecipe } from '../../prop-types';

export type RockKindId =
  | 'boulder' | 'granite' | 'mossy' | 'slab' | 'sandstone' | 'basalt' | 'cliff' | 'canyon' | 'spire'
  | 'pebbles' | 'gravel' | 'river' | 'chips' | 'flat' | 'fieldstone';

export interface RockStart {
  id: RockKindId;
  category: Extract<PropCategory, 'rock' | 'stone'>;
  recipe: RockRecipe;
}

export class RockKinds {
  /** Those of a category, in the order they are offered. */
  static for(category: PropCategory): readonly RockStart[] {
    return ROCK_STARTS.filter((s) => s.category === category);
  }

  /** The kind a recipe was started from, by what the simple settings leave alone; null when it is none of them. */
  static of(recipe: RockRecipe): RockStart | null {
    const own = RockKinds.traits(recipe);
    return ROCK_STARTS.find((s) => RockKinds.traits(s.recipe) === own) ?? null;
  }

  /** Whether it is a kind as it comes, with no changes to lose. */
  static isUntouched(recipe: RockRecipe): boolean {
    const text = JSON.stringify(recipe);
    return ROCK_STARTS.some((s) => JSON.stringify(s.recipe) === text);
  }

  private static traits(r: RockRecipe): string {
    return [r.roundness, r.taper, r.lumps, r.cuts, r.cutDepth, r.layers, r.blocks, r.upright, r.earthColor].join();
  }
}

const rock = (id: RockKindId, recipe: Partial<RockRecipe>): RockStart => ({ id, category: 'rock', recipe: { ...DEFAULT_ROCK_RECIPE, ...recipe } });
/** Small ones: a coarse mesh, and nothing grows on them. */
const stone = (id: RockKindId, recipe: Partial<RockRecipe>): RockStart =>
  ({ id, category: 'stone', recipe: { ...DEFAULT_ROCK_RECIPE, detail: 2, cracks: 0, lichen: 0, earth: 0.15, roughness: 0.35, ...recipe } });

export const ROCK_STARTS: readonly RockStart[] = [
  rock('boulder', {}),
  rock('granite', { width: 2.6, height: 1.9, depth: 2.1, roundness: 0.16, taper: 0.2, lumps: 0.3, cuts: 14, cutDepth: 0.34, cracks: 0.45, blocks: 0.75, roughness: 0.55, color: '#aaa49b', darkColor: '#37363a', lichen: 0.25 }),
  rock('mossy', { width: 2.4, height: 1.6, depth: 2, roundness: 0.75, taper: 0.1, lumps: 0.7, cuts: 6, cutDepth: 0.22, cracks: 0.18, stone: 'basalt', color: '#8b8981', darkColor: '#34332f', lichen: 0.3, moss: 0.7, earth: 0.45 }),
  rock('slab', { width: 3.4, height: 0.9, depth: 2.4, roundness: 0.18, taper: 0.12, lumps: 0.35, cuts: 8, cutDepth: 0.26, layers: 0.6, layerSize: 0.2, cracks: 0.25, blocks: 0.8, roughness: 0.35, stone: 'slate', color: '#8c9092', darkColor: '#33363b', lichen: 0.4 }),
  rock('sandstone', { width: 3, height: 2, depth: 2.4, roundness: 0.55, taper: 0.2, lumps: 0.65, cuts: 7, cutDepth: 0.24, layers: 0.75, layerSize: 0.3, cracks: 0.15, blocks: 0.8, roughness: 0.4, stone: 'sandstone', color: '#c8a07a', darkColor: '#6b4630', lichen: 0, earth: 0.3, earthColor: '#94683f' }),
  rock('basalt', { width: 2, height: 2.6, depth: 1.8, roundness: 0.1, taper: 0.28, lumps: 0.2, cuts: 12, cutDepth: 0.3, cracks: 0.75, blocks: 0.42, upright: 0.3, roughness: 0.35, stone: 'basalt', color: '#77777a', darkColor: '#232428', lichen: 0.2 }),
  rock('cliff', { width: 12, height: 9, depth: 6.5, detail: 4, roundness: 0.42, taper: 0.2, lumps: 0.8, cuts: 14, cutDepth: 0.26, layers: 0.42, layerSize: 1.5, cracks: 0.95, blocks: 0.34, upright: 0.36, roughness: 0.75, stone: 'limestone', color: '#b8b0a1', darkColor: '#47423a', lichen: 0.12, moss: 0.25, earth: 0.2 }),
  rock('canyon', { width: 14, height: 11, depth: 7.5, detail: 4, roundness: 0.45, taper: 0.18, lumps: 0.85, cuts: 10, cutDepth: 0.22, layers: 0.8, layerSize: 1.7, cracks: 0.85, blocks: 0.36, upright: 0.32, roughness: 0.65, stone: 'sandstone', color: '#c4926a', darkColor: '#63392a', lichen: 0, earth: 0.25, earthColor: '#a06f49' }),
  rock('spire', { width: 3.6, height: 9, depth: 3.2, detail: 4, roundness: 0.4, taper: 0.62, lumps: 0.75, cuts: 10, cutDepth: 0.24, layers: 0.55, layerSize: 0.9, cracks: 0.45, blocks: 0.4, upright: 0.5, roughness: 0.55, stone: 'limestone', color: '#b3a893', darkColor: '#4b4236', lichen: 0.15, earth: 0.2 }),
  stone('pebbles', { width: 0.11, height: 0.06, depth: 0.085, count: 14, spread: 0.6, detail: 1, roundness: 1, taper: 0, lumps: 0.3, cuts: 0, cutDepth: 0, roughness: 0.12, color: '#a8a196', darkColor: '#55504a' }),
  stone('gravel', { width: 0.06, height: 0.045, depth: 0.05, count: 24, spread: 0.45, detail: 1, roundness: 0.4, taper: 0.1, lumps: 0.4, cuts: 7, cutDepth: 0.35, roughness: 0.3, stone: 'limestone', color: '#9d978d', darkColor: '#4d4841' }),
  stone('river', { width: 0.36, height: 0.17, depth: 0.27, roundness: 0.96, taper: 0, lumps: 0.32, cuts: 0, cutDepth: 0, roughness: 0.14, color: '#98978f', darkColor: '#4a4a47' }),
  stone('chips', { width: 0.24, height: 0.13, depth: 0.17, count: 6, spread: 0.7, roundness: 0.08, taper: 0.25, lumps: 0.2, cuts: 12, cutDepth: 0.42, stone: 'limestone', color: '#a49c8e', darkColor: '#453f36' }),
  stone('flat', { width: 0.42, height: 0.07, depth: 0.3, count: 3, spread: 0.85, roundness: 0.3, taper: 0.06, lumps: 0.35, cuts: 7, cutDepth: 0.3, layers: 0.4, layerSize: 0.03, stone: 'slate', color: '#8b8f92', darkColor: '#393c41' }),
  stone('fieldstone', { width: 0.55, height: 0.36, depth: 0.46, detail: 2, roundness: 0.66, taper: 0.1, lumps: 0.55, cuts: 9, cutDepth: 0.3, roughness: 0.45, cracks: 0.1, lichen: 0.45, moss: 0.35, earth: 0.4 }),
];
