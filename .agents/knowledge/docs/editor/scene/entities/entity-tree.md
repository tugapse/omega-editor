# EntityTree (`src/editor/scene/entities/entity-tree.ts`)

This file provides static utility methods for manipulating the hierarchical structure (tree) of entities within a scene managed by `omega-game-engine`.

## Look here to
- How to recursively remove an entity and all its children from a scene.
- How to generate a unique name for an entity based on a base name and a list of existing names.
- How to reorder an entity relative to another entity within the list of siblings.
- How to determine if one entity is an ancestor of another entity in the scene hierarchy.
- How to retrieve only the top-level entities from a collection of all scene entities.
- How to collect an entity and all of its descendants, including runtime-created ones.
- How to move an entity either inside a target or as a sibling above or below it.

## Not here
- The definition of `Scene` or `SceneEntity`: these are imported from `omega-game-engine`.
- The definition of `DropPosition`: this is exported by this file, but its usage is controlled by the methods here.

## How it works
### Removing an entity and its subtree
1. Call `EntityTree.remove(scene, entity)`.
2. Filter `scene.objects` to find all direct children of `entity` (where `entity` is the parent's parent entity).
3. Recursively call `EntityTree.remove(scene, child)` for each found child.
4. Call `scene.removeEntity(entity)` to remove the entity itself.

### Finding a unique name
1. Call `EntityTree.uniqueName(taken, base)`.
2. Create a `Set` from the input `taken` iterable for fast lookups.
3. If `base` is not in the set, return `base`.
4. Otherwise, strip any existing ` (N)` suffix from `base` to get the `stem`.
5. Increment `i` starting from 1 until `${stem} (${i})` is not found in the set.
6. Return the resulting unique name string.

### Placing an entity after an anchor
1. Call `EntityTree.placeAfter(objects, entity, anchor)`.
2. Find the index (`from`) of `entity` in `objects`. If not found, return.
3. Remove `entity` from its current position using `objects.splice(from, 1)`.
4. Find the index of `anchor` in `objects`.
5. Insert `entity` immediately after `anchor` using `objects.splice(objects.indexOf(anchor) + 1, 0, entity)`.

### Checking for ancestry
1. Call `EntityTree.isDescendant(entity, ancestor)`.
2. Start traversal from `entity.transform.parent`.
3. Loop upwards through the parent chain (`t = t.parent`).
4. If the current parent `t` matches the `ancestor.transform`, return `true`.
5. If the loop completes without a match, return `false`.

### Getting top-level entities
1. Call `EntityTree.topLevel(entities)`.
2. Create a unique array of entities from the input `entities` using `new Set()`.
3. Filter this unique list, keeping only entities (`e`) for which no other entity (`other`) in the list is a descendant of `e` (checked via `EntityTree.isDescendant(e, other)`).

### Collecting a full subtree
1. Call `EntityTree.subtree(objects, root)`.
2. Initialize the result array `out` with `[root]`.
3. Iterate through the current size of `out`.
4. For each entity in `out`, iterate through all entities in `objects`.
5. If an entity `e` has `out[i]` as its parent's parent entity, add `e` to `out`.

### Moving an entity
1. Call `EntityTree.move(objects, entity, target, position)`.
2. Determine the parent context: if `position` is `'inside'`, the parent is `target.transform`; otherwise, it is `target.transform.parent`.
3. If `entity.transform.parent` is not equal to the determined `parent`, set the entity's parent using `entity.transform.setParent(parent ?? null)`.
4. If `position` is `'inside'`, return immediately.
5. Remove `entity` from its current position in `objects`.
6. Find the index (`at`) of `target` in `objects`.
7. Insert `entity` into `objects` either before (`position === 'above' ? at : at + 1`) or after the target's index.

## Changing it
### Changing entity removal logic
1. Modify `EntityTree.remove` to change how children are identified (currently uses `e.transform.parent?.parentEntity === entity`).
2. Ensure the recursive call handles the new identification logic correctly.

### Modifying name generation rules
1. Adjust the logic within `EntityTree.uniqueName` to change how the `stem` is calculated or how the counter `i` is incremented.
2. Verify that the `Set` initialization correctly handles the input `taken` iterable.

### Altering entity placement order
1. Modify `EntityTree.placeAfter` to change the insertion point logic (e.g., inserting before the anchor instead of after).
2. Ensure the index lookups (`objects.indexOf(entity)` and `objects.indexOf(anchor)`) remain valid for the desired behavior.

## Contracts & pitfalls
- `EntityTree.remove` relies on `scene.objects` containing all relevant entities and that `scene.removeEntity` correctly handles the entity removal.
- `EntityTree.isDescendant` relies on the integrity of the `transform.parent` chain being correctly maintained by the engine.
- `EntityTree.placeAfter` and `EntityTree.move` assume that `entity` and `anchor` (or `target`) are present in the provided `objects` array for correct index manipulation.
- `EntityTree.subtree` relies on checking `e.transform.parent?.parentEntity === out[i]` to find children, which is specific to how the engine structures parent/child relationships for iteration.

## Configuration
No configuration.
