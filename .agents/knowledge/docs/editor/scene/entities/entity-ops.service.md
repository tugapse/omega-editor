# EntityOpsService (`src/editor/scene/entities/entity-ops.service.ts`)

This service manages all transactional operations on the scene entities, including creation, deletion, duplication, movement, and renaming, ensuring all changes are recorded for undo/redo functionality.

## Look here to
- How to implement the undo/redo logic for entity removal using `remove`?
- Where is the logic for restoring deleted entities based on snapshots found?
- How to duplicate an entity while ensuring a unique name is generated?
- What is the flow for moving entities relative to a target entity using `move`?
- How does the service record an entity addition to enable undo?

## Not here
- The definition of `SceneEntity` or `Scene` objects: defined in `omega-game-engine`.
- The mechanism for selecting an entity in the UI: handled by `SceneTreeService` ([editor/scene/entities/entity-tree.md]).
- The core editor state management: handled by `EditorService` ([editor/core/editor.service.md]).

## How it works
### Removing Entities
1. Call `remove(entities, label)`: Identifies top-level entities to remove using `EntityTree.topLevel`.
2. For each root entity, it takes a snapshot using `this.snapshots.take(e)` and determines its placement using `this.placeOf(scene, e)`.
3. The entities are removed from the scene using `this.removeByUuid(scene, uuids)`.
4. `this.history.record` is called, storing a `label`, an `undo` function (which calls `this.restore`), and a `redo` function (which calls `this.removeByUuid`).

### Inserting Entities
1. Call `insert(snapshots, parent, keepIds, label)`: Iterates over provided `EntitySnapshot` objects.
2. For each snapshot, it restores the entity using `this.snapshots.restore(snapshot, parent?.transform ?? null, keepIds)`.
3. The resulting roots are recorded in the scene history using `this.recordAdded(scene, roots, label)`.

### Duplicating Entities
1. Call `duplicate(entities, label)`: Iterates over top-level entities using `EntityTree.topLevel`.
2. For each original entity, it takes a snapshot (`this.snapshots.take(original)`).
3. The snapshot is restored using `this.snapshots.restore(..., original.transform.parent, false)`.
4. The new root's name is made unique using `EntityTree.uniqueName` and placed after the original using `EntityTree.placeAfter`.
5. The additions are recorded using `this.recordAdded(scene, roots, label)`.

### Moving Entities
1. Call `move(entities, target, position, label)`: Filters entities to move using `EntityTree.topLevel`.
2. If a `target` exists, it iterates over entities, moving them sequentially using `EntityTree.move` based on `position` ('above', 'below', 'inside').
3. If no `target`, it sets the parent of moving entities to null.
4. Before and after states are captured using `this.placeOf` and recorded in history via `this.history.record`, providing `undo` and `redo` functions that call `this.applyPlaces`.

### Restoring Deleted Entities (Undo)
1. The `undo` function from `remove` calls `this.restore(removed)`.
2. `this.restore` sorts the `removed` items by their original `place.index`.
3. It iterates, restoring each snapshot using `this.snapshots.restore(snapshot, parent?.transform ?? null, true)`.
4. The restored entity is placed in the scene using `EntityOpsService.moveToIndex`.
5. The scene is updated, and the first restored entity is selected.

## Changing it
### Modifying Entity Deletion Logic
1. Change the filtering logic within `remove` if the definition of "top-level" needs adjustment.
2. Ensure that any changes to `EntityTree.topLevel` are reflected in `editor/scene/entities/entity-tree.ts`.
3. Verify that the `undo` function correctly calls `this.restore` with the captured `Removed` array structure.

### Altering Entity Placement During Restoration
1. Modify the logic inside `this.restore` if the parent entity lookup (`scene.getEntitieByUuid(place.parentUuid)`) needs to account for different scene states.
2. If the restoration process should not rely on the original index order, change the sorting logic in `this.restore`.

## Contracts & pitfalls
- `remove` relies on `EntityTree.topLevel` correctly identifying the roots of the entities being removed.
- `rename` assumes that `this.requireScene().getEntitieByUuid(uuid)` will successfully find the entity, otherwise it throws an error.
- `move` assumes that `EntityTree.isDescendant` correctly determines hierarchical relationships.
- `restore` requires that the `place.parentUuid` corresponds to an entity that exists in the scene when `this.requireScene()` is called during undo.
- `applyPlaces` throws an error if an entity UUID in the `Place` array is no longer present in the scene.

## Configuration
No configuration.
