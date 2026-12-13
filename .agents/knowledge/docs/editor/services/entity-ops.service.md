# EntityOpsService (`src/editor/services/entity-ops.service.ts`)

This service manages all structural modifications to the scene graph, including creation, deletion, duplication, movement, and renaming of entities, while ensuring these changes are recorded for undo/redo functionality.

## Look here to
- How to implement an undo/redo action for entity deletion.
- Where to modify the logic for moving entities relative to a target entity.
- How to trigger a scene update after an entity is added or modified.
- What data structures define the placement (`Place`) and deletion context (`Removed`) for history tracking.
- How to restore a deleted entity back into the scene using its snapshot and original placement.

## Not here
- The definition of scene entities or the structure of the scene itself is in `omega-game-engine`.
- The specific logic for determining entity placement or hierarchy traversal is in `editor/scene/entity-tree.ts` ([editor/scene/entity-tree.md](/editor/scene/entity-tree.md)).
- The mechanism for saving and restoring entity states is handled by `EntitySnapshotService` ([./entity-snapshot.service.md](/editor/services/entity-snapshot.service.md)).
- The overall scene state management is exposed via `EditorService` ([./editor.service.md](/editor/services/editor.service.md)).

## How it works
### Entity Deletion Flow
1. Call `remove(entities, label)`: Identifies top-level entities to remove.
2. For each entity, it calls `snapshots.take(e)` to capture its state and `placeOf(scene, e)` to record its location.
3. `removeByUuid` is called to physically delete the entities from the scene.
4. `history.record` is called, storing a function to `restore` (undo) and a function to re-run `removeByUuid` (redo).

### Entity Insertion Flow
1. Call `insert(snapshots, parent, keepIds, label)`: Iterates through provided `EntitySnapshot[]`.
2. For each snapshot, `snapshots.restore` is called, using the provided `parent` to place the entity.
3. The resulting entities are collected and `recordAdded` is called.
4. `recordAdded` emits scene updates, selects the first root, and records the addition in history, capturing snapshots of the newly added entities.

### Entity Duplication Flow
1. Call `duplicate(entities, label)`: Iterates through top-level entities.
2. For each original, it calls `snapshots.restore` using the original's parent context to create a copy.
3. The copy's name is generated using `uniqueEntityName` based on existing names.
4. `placeAfter` is used to position the duplicate immediately after the original in the scene objects.
5. `recordAdded` is called to log the duplication event.

### Entity Movement Flow
1. Call `move(entities, target, position, label)`: Filters entities that are not the target and are not descendants of the target.
2. If a `target` exists, entities are moved sequentially using `moveEntity` based on `position` ('above' or 'inside'), updating the `anchor` entity.
3. If no `target` exists, entities are detached from their parents.
4. The original and final placements are recorded via `history.record` for undo/redo, and `editorService.onSceneUpdated` is emitted.

### Entity Renaming Flow
1. Call `rename(entity, name, label)`: Checks if the name is different from the current name.
2. The entity's name is updated immediately.
3. `history.record` is called, storing a setter function that reverts the name to the previous value for undo, and sets the new name for redo.

## Changing it
### Modifying Entity Deletion Behavior
1. Modify the logic within `remove(entities, label)` to change how `roots` are filtered from `topLevel(entities)`.
2. Ensure that if filtering changes, the corresponding `undo` and `redo` functions in `history.record` correctly handle the modified set of entities.

### Changing Entity Movement Logic
1. Adjust the conditional logic inside `move(entities, target, position, label)` that determines which entities are considered `moving`.
2. If changing how movement is anchored, update the loop structure within the `if (target)` block to correctly manage the `anchor` entity.
3. Ensure that `this.editorService.onSceneUpdated.emit(scene)` is called after the movement logic completes.

### Customizing Entity Creation/Restoration
1. Modify `snapshots.restore` calls within `insert` or `duplicate` if the restoration process needs to use different default transformation values or ID retention logic.
2. Update the `keepIds` boolean passed to `snapshots.restore` if the persistence requirements change.

## Contracts & pitfalls
- `remove` relies on `topLevel(entities)` from `editor/scene/entity-tree.ts` to correctly identify root entities for deletion.
- `rename` assumes that `requireScene().getEntitieByUuid(uuid)` will succeed during the undo/redo process; failure throws an error.
- `move` relies on `isDescendantOf` from `editor/scene/entity-tree.ts` to correctly filter entities that should not be moved relative to a target.
- The `restore` method requires that the scene state (`this.requireScene()`) is available when undoing/redoing, or it throws an error.
- `recordAdded` assumes that after entities are added, taking snapshots immediately is the correct pattern for history recording.

## Configuration
No configuration.
