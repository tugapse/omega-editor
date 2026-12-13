# Entity Tree Utilities (`src/editor/scene/entity-tree.ts`)

This file provides utility functions for manipulating the hierarchical structure and ordering of entities within a scene, such as removing subtrees, determining entity relationships, and reordering siblings.

## Look here to
- How do I recursively remove an entity and all its children from the scene?
- What is the correct way to generate a unique name for an entity when duplicates exist?
- How can I move an entity to be immediately before or after another entity in the sibling list?
- How do I find all entities that are not children of any other entity in a given list?
- How can I retrieve an entity and all its descendants, including transient ones?

## Not here
- The definition of `Scene` or `SceneEntity`: These are imported from `omega-game-engine`.
- The actual scene object containing the entities: Functions operate on provided `Scene` and `SceneEntity` arguments.

## How it works
### Removing an Entity Tree
1. `removeEntityTree` filters the scene's objects to find all direct children of the input `entity`.
2. It recursively calls `removeEntityTree` on each found child.
3. Finally, it calls `scene.removeEntity(entity)` to remove the root entity.

### Finding Top Level Entities
1. `topLevel` creates a unique set of entities from the input array.
2. It filters this set, keeping only entities for which `isDescendantOf` returns false when checked against any other entity in the set.

### Subtree Traversal
1. `subtreeWithTransient` initializes an output array with the `root` entity.
2. It iterates through the current contents of the output array (`out`).
3. In each iteration, it scans all input `objects` to find any entity whose parent's parent entity matches an entity already in `out`, adding these found entities to `out`.

### Moving an Entity
1. `moveEntity` first determines the correct parent (`parent`) based on the `position` ('inside' targets the entity itself; 'above'/'below' targets the entity's parent).
2. It sets the entity's parent to this determined `parent` if it is not already there.
3. If the position is not 'inside', it removes the `entity` from the `objects` array.
4. It then inserts the `entity` into the `objects` array either before (`position === 'above'`) or after (`position === 'below'`) the `target` entity's index.

## Changing it
### Modifying Entity Ordering Logic
1. If you need to change how siblings are ordered when using `moveEntity`, modify the logic within `moveEntity` that uses `objects.splice` based on `position`.
2. If you need to change how the sibling order is determined, you must examine how the `objects` array passed to `moveEntity` is populated elsewhere.

### Changing Name Generation Rules
1. To alter how `uniqueEntityName` handles naming collisions, modify the logic inside the `while` loop that increments `i` or the logic that derives the `stem` from `base`.

## Contracts & pitfalls
- `removeEntityTree` relies on `scene.objects` containing all relevant entities; if this list is incomplete, the removal will be partial.
- `isDescendantOf` checks parent pointers (`t.parent`); if an entity's parent pointer is corrupted, the check may fail or loop infinitely (though the loop condition `t` handles null termination).
- `placeAfter` and `moveEntity` assume the `objects` array accurately reflects the current sibling order; modifying this array externally without using these functions can lead to inconsistent state.
- `uniqueEntityName` assumes that the base name provided is the canonical form, and it strips trailing ` (N)` patterns to find the stem.

## Configuration
No configuration.
