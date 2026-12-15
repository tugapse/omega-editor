/**
 * Every prop generator by id.
 */
import { GeneratorId, PropCategory } from '../prop-types';
import { PropGenerator } from './generator';
import { GRASS_GENERATOR } from './grass';
import { MODEL_GENERATOR } from './model';
import { TREE_GENERATOR } from './tree';
import { ROCK_GENERATOR } from './rock';

const GENERATORS: { [G in GeneratorId]: PropGenerator<G> } = {
  rock: ROCK_GENERATOR,
  tree: TREE_GENERATOR,
  grass: GRASS_GENERATOR,
  model: MODEL_GENERATOR,
};

/**
 * The generator of an id.
 * @param id The generator id.
 * @returns It.
 */
export function generatorOf<G extends GeneratorId>(id: G): PropGenerator<G> {
  return GENERATORS[id];
}

/**
 * The generators a category can use.
 * @param category The category.
 * @returns Their ids.
 */
export function generatorsFor(category: PropCategory): GeneratorId[] {
  return (Object.keys(GENERATORS) as GeneratorId[]).filter((id) => GENERATORS[id].categories.includes(category));
}
