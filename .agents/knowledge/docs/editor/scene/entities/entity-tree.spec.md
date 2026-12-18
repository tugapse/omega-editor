# EntityTree.spec.ts (`editor/scene/entities/entity-tree.spec.ts`)

This file contains unit tests verifying the utility functions within `EntityTree` related to managing entity names, ordering, and hierarchy within the entity tree structure.

## Look here to
- verify the logic for generating unique entity names using `EntityTree.uniqueName`
- check how `EntityTree.placeAfter` reorders entities in an array based on an anchor
- confirm that `EntityTree.topLevel` correctly filters out child entities from a list
- test the behavior of `EntityTree.uniqueName` when reusing numbered names like 'Tree (1)'

## Not here
- The implementation details of `EntityTree` itself (see [editor/scene/entities/entity-tree.md](/editor/scene/entities/entity-tree.md)).
- The definition of `SceneEntity` objects (referenced via `import('omega-game-engine').SceneEntity`).

## How it works
### Testing EntityTree.uniqueName
1. Call `EntityTree.uniqueName` with an array of `existingNames` and a `candidateName`.
2. The function checks if `candidateName` is present in `existingNames`.
3. If free, it returns `candidateName`.
4. If taken, it appends numerical suffixes (e.g., `(1)`, `(2)`), incrementing the count based on existing numbered names.

### Testing EntityTree.placeAfter
1. Call `EntityTree.placeAfter` with an array of `objects`, `entityToMove`, and `anchor`.
2. The function searches for both `entityToMove` and `anchor` within `objects`.
3. If both are found, `entityToMove` is removed and inserted immediately after `anchor`.
4. If either entity is not found, the original order of `objects` is maintained.

### Testing EntityTree.topLevel
1. Call `EntityTree.topLevel` with an array of `entities`.
2. The function iterates through the entities, checking the `parent` property of each entity's transform.
3. If an entity's parent is present within the provided set of entities, it is dropped from the resulting array.
4. Entities whose parent is `null` or not in the set are retained as top-level.

## Changing it
### Modifying name uniqueness logic
1. Modify the logic within `EntityTree.uniqueName` to alter how suffixes are generated or checked against `existingNames`.
2. Update the corresponding `it` blocks in this file to reflect the new expected behavior for name generation.

### Changing entity reordering behavior
1. Adjust the logic inside `EntityTree.placeAfter` to change how the move is executed (e.g., moving before the anchor, or handling missing entities differently).
2. Update the `it` blocks in this file to assert the new resulting array order.

## Contracts & pitfalls
- `EntityTree.placeAfter` assumes that the entities passed into the array (`objects`) are the exact objects being passed as `entityToMove` and `anchor` for reliable comparison.
- `EntityTree.topLevel` relies on the `transform.parent` property correctly referencing other entities within the input array for accurate hierarchy detection.

## Configuration
No configuration.
