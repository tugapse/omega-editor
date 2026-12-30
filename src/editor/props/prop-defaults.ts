import {
  PropCategory,
  PropWind,
  GeneratorRecipes,
  GeneratorId,
  PropDocument,
  DEFAULT_ROCK_RECIPE,
  DEFAULT_GRASS_RECIPE,
  DEFAULT_TREE_RECIPE,
  DEFAULT_MODEL_RECIPE,
} from './prop-types';

/** The levels of detail of a new tree: the engine draws a picture of it from the last distance on. */
export const TREE_LEVELS = { levels: 3, distances: [12, 30] };

/** Those of grass: where the terrain's own blades change. */
export const GRASS_LEVELS = { levels: 3, distances: [9, 24] };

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
    const big = category === 'rock';
    if (generator === 'grass') return structuredClone(DEFAULT_GRASS_RECIPE);
    if (generator === 'tree') return structuredClone(DEFAULT_TREE_RECIPE);
    if (generator === 'model') return { ...DEFAULT_MODEL_RECIPE, models: [], doubleSided: category === 'tree' || category === 'grass' };
    return { ...DEFAULT_ROCK_RECIPE, faceted: big, moss: big ? 0.25 : 0, stretch: big ? 1.5 : 1 };
  }

  /**
   * A new prop of a category, with its generator's defaults.
   * @param category The category.
   * @returns The document data.
   */
  static create(category: PropCategory): PropDocument {
    const big = category === 'rock';
    const grass = category === 'grass';
    const generator = PropDefaults.generator(category);
    return {
      category,
      generator,
      recipe: PropDefaults.recipe(generator, category),
      seed: 1,
      variants: grass || category === 'tree' ? 2 : 3,
      material: { parts: {}, size: 512 },
      collision: { kind: category === 'stone' ? 'sphere' : category === 'tree' ? 'trunk' : 'none', minSize: category === 'stone' ? 0.6 : 0 },
      lod: grass || category === 'tree' ? structuredClone(grass ? GRASS_LEVELS : TREE_LEVELS) : { levels: 2, distances: [big ? 60 : 25] },
      shadows: !grass,
    };
  }

  /** The wind of a category. */
  static wind(category: PropCategory): PropWind {
    return category === 'grass' ? 'grass' : category === 'tree' ? 'tree' : 'none';
  }
}
