# EntityTreeSpec (`editor/scene/entity-tree.spec.ts`)

This file contains unit tests verifying the behavior of entity tree manipulation functions: `uniqueEntityName`, `placeAfter`, and `topLevel`.

## Look here to
- verify the logic for generating unique names for entities like 'Tree (1)'
- test how `placeAfter` reorders entities within a list
- confirm that `topLevel` correctly filters out child entities from a list
- check the edge case where `placeAfter` receives missing entities

## Not here
- The implementation details of `uniqueEntityName`, `placeAfter`, or `topLevel` themselves (they are imported from `./entity-tree`).
- The definition of `SceneEntity` (it is imported from `omega-game-engine`).

## How it works
### Testing `uniqueEntityName`
1. Call `uniqueEntityName` with a list of existing names and a proposed name.
2. The function checks if the proposed name is free; if so, it returns the name.
3. If the name is taken, it increments a counter based on the existing names to return a numbered version (e.g., 'Tree (1)').
4. It handles complex counting by finding the stem of a numbered name to ensure sequential numbering (e.g., 'Tree (3)' after 'Tree (1)' and 'Tree (2)').

### Testing `placeAfter`
1. Call `placeAfter` with an array of objects, a target entity, and an anchor entity.
2. The function modifies the input array by inserting the target entity immediately after the anchor entity if both exist.
3. If the target or anchor is not found in the array, the array order remains unchanged.

### Testing `topLevel`
1. Call `topLevel` with an array of entities.
2. The function iterates through the list and filters out any entity whose `transform.parent` points to another entity within the list (or whose parent is not null, based on the test case structure).
3. The resulting array contains only entities that are at the top level (parent is null or not present in the list).

## Changing it
### Adjusting `uniqueEntityName` numbering logic
1. Modify the logic within `uniqueEntityName` (in `./entity-tree`) to change how numbering starts or increments.
2. Update the corresponding test cases in `editor/scene/entity-tree.spec.ts` to reflect the new expected behavior.

### Changing `placeAfter` insertion behavior
1. Modify the implementation of `placeAfter` (in `./entity-tree`) to change insertion rules (e.g., insert before instead of after).
2. Update the `placeAfter` test suite in `editor/scene/entity-tree.spec.ts` to assert the new ordering.

## Contracts & pitfalls
- `uniqueEntityName` relies on the input list containing all currently used names for accurate counting.
- `topLevel` assumes that `SceneEntity` objects have a `transform` property containing a `parent` reference that can be checked for nullity or presence in the list.
- The `placeAfter` function mutates the input array (`objects`).

## Configuration
No configuration.
