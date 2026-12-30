import {
  PropCategory,
  PropWind,
  GeneratorRecipes,
  GeneratorId,
  PropDocument,
  PropCollisionKind,
  DEFAULT_GRASS_RECIPE,
  DEFAULT_TREE_RECIPE,
  DEFAULT_MODEL_RECIPE,
} from './prop-types';
import { RockKinds } from './generators/rock/rock-kinds';

/** The levels of detail of a new tree: the engine draws a picture of it from the last distance on. */
export const TREE_LEVELS = { levels: 3, distances: [12, 30] };

/** Those of grass: where the terrain's own blades change. */
export const GRASS_LEVELS = { levels: 3, distances: [9, 24] };

/** Those of rocks, and of the small stones. */
export const ROCK_LEVELS = { levels: 3, distances: [22, 60] };
export const STONE_LEVELS = { levels: 2, distances: [9] };

const COLLISIONS: Record<PropCategory, PropCollisionKind> = { tree: 'trunk', grass: 'none', rock: 'hull', stone: 'sphere' };
const LEVELS: Record<PropCategory, PropDocument['lod']> = { tree: TREE_LEVELS, grass: GRASS_LEVELS, rock: ROCK_LEVELS, stone: STONE_LEVELS };

/** What new props start with, per category. */
export class PropDefaults {
  /**
   * The generator a category uses by default.
   * @param category The category.
   */
  static generator(category: PropCategory): GeneratorId {
    return category === 'grass' ? 'grass' : category === 'tree' ? 'tree' : 'rock';
  }

  /**
   * A generator's default recipe for a category.
   * @param generator The generator.
   * @param category The category.
   */
  static recipe(generator: GeneratorId, category: PropCategory): GeneratorRecipes[GeneratorId] {
    if (generator === 'grass') return structuredClone(DEFAULT_GRASS_RECIPE);
    if (generator === 'tree') return structuredClone(DEFAULT_TREE_RECIPE);
    if (generator === 'model') return { ...DEFAULT_MODEL_RECIPE, models: [], doubleSided: category === 'tree' || category === 'grass' };
    return { ...RockKinds.for(category === 'stone' ? 'stone' : 'rock')[0].recipe };
  }

  /**
   * A new prop of a category, with its generator's defaults.
   * @param category The category.
   * @returns The document data.
   */
  static create(category: PropCategory): PropDocument {
    const grass = category === 'grass';
    const generator = PropDefaults.generator(category);
    return {
      category,
      generator,
      recipe: PropDefaults.recipe(generator, category),
      seed: 1,
      variants: grass || category === 'tree' ? 2 : 3,
      material: { parts: {}, size: 512 },
      collision: { kind: COLLISIONS[category], minSize: category === 'stone' ? 0.6 : 0 },
      lod: structuredClone(LEVELS[category]),
      shadows: !grass,
    };
  }

  /** The wind of a category. */
  static wind(category: PropCategory): PropWind {
    return category === 'grass' ? 'grass' : category === 'tree' ? 'tree' : 'none';
  }
}
