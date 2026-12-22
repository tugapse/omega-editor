import { EntityTree } from 'src/editor/scene/entities/entity-tree';

/**
 * @description Tests the utility functions for managing entity names, ordering, and hierarchy within the entity tree structure.
 * This suite verifies the logic for generating unique names, reordering elements, and filtering out child entities.
 */
describe('EntityTree.uniqueName', () => {
  /**
   * @description Tests that EntityTree.uniqueName correctly selects a free name when available.
   * @param {string[]} existingNames - An array of names already in use.
   * @param {string} candidateName - The name to check for uniqueness.
   * @returns {string} The unique name.
   */
  it('keeps a free name', () => {
    expect(EntityTree.uniqueName(['Tree'], 'Rock')).toBe('Rock');
  });

  /**
   * @description Tests that EntityTree.uniqueName correctly appends numerical suffixes when a name is taken.
   * @param {string[]} existingNames - An array of names already in use.
   * @param {string} candidateName - The name to check for uniqueness.
   * @returns {string} The unique name.
   */
  it('numbers a taken name', () => {
    expect(EntityTree.uniqueName(['Tree'], 'Tree')).toBe('Tree (1)');
    expect(EntityTree.uniqueName(['Tree', 'Tree (1)'], 'Tree')).toBe('Tree (2)');
  });

  /**
   * @description Tests that EntityTree.uniqueName correctly increments the count when attempting to reuse a numbered name.
   * @param {string[]} existingNames - An array of names already in use.
   * @param {string} candidateName - The name to check for uniqueness.
   * @returns {string} The unique name.
   */
  it('counts on from the stem of a numbered name', () => {
    expect(EntityTree.uniqueName(['Tree', 'Tree (1)', 'Tree (2)'], 'Tree (1)')).toBe('Tree (3)');
  });
});

describe('EntityTree.placeAfter', () => {
  const a = { name: 'a' } as never;
  const b = { name: 'b' } as never;
  const c = { name: 'c' } as never;

  /**
   * @description Tests the core functionality of EntityTree.placeAfter: moving a specified entity immediately after an anchor entity in an array.
   * @param {never[]} objects - The array of entities to modify.
   * @param {never} entityToMove - The entity that needs to be moved.
   * @param {never} anchor - The entity after which the move should occur.
   */
  it('moves the entity right after the anchor', () => {
    const objects = [a, b, c];
    EntityTree.placeAfter(objects, c, a);
    expect(objects).toEqual([a, c, b]);
  });

  /**
   * @description Tests that EntityTree.placeAfter maintains the original order if either the entity to move or the anchor is not found in the list.
   * @param {never[]} objects - The array of entities to modify.
   * @param {never} entityToMove - The entity that needs to be moved.
   * @param {never} anchor - The entity after which the move should occur.
   */
  it('leaves the order alone when either is missing', () => {
    const objects = [a, b];
    EntityTree.placeAfter(objects, c, a);
    expect(objects).toEqual([a, b]);
  });
});

describe('EntityTree.topLevel', () => {
  /**
   * @description Tests that EntityTree.topLevel correctly filters an array of entities, retaining only those that do not have a parent within the provided set.
   * @param {never[]} entities - An array of SceneEntity objects.
   * @returns {never[]} An array containing only the top-level entities.
   */
  it('drops the entities that are under another one of the list', () => {
    const parent = { transform: { parent: null } } as never as import('omega-game-engine').SceneEntity;
    const child = { transform: { parent: parent.transform } } as never as import('omega-game-engine').SceneEntity;
    const other = { transform: { parent: null } } as never as import('omega-game-engine').SceneEntity;
    expect(EntityTree.topLevel([child, parent, other, parent])).toEqual([parent, other]);
  });
});