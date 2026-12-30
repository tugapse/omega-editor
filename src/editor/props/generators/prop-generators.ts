/**
 * Every prop generator by id.
 */
import { GeneratorId, PropCategory } from '../prop-types';
import { PropGenerator } from './generator';
import { GrassGenerator } from './grass/grass-generator';
import { ModelGenerator } from './model-generator';
import { TreeGenerator } from './tree-generator';
import { RockGenerator } from './rock/rock-generator';

/** The prop generators. */
export class PropGenerators {
  private static readonly all: { [G in GeneratorId]: PropGenerator<G> } = {
    rock: new RockGenerator(),
    tree: new TreeGenerator(),
    grass: new GrassGenerator(),
    model: new ModelGenerator(),
  };

  /** The generator of an id. */
  static get<G extends GeneratorId>(id: G): PropGenerator<G> {
    return PropGenerators.all[id];
  }

  /**
   * The generators a category can use.
   * @param category The category.
   * @returns Their ids.
   */
  static for(category: PropCategory): GeneratorId[] {
    return (Object.keys(PropGenerators.all) as GeneratorId[]).filter((id) => PropGenerators.all[id].categories.includes(category));
  }
}
