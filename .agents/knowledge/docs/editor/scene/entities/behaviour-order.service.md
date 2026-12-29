# BehaviourOrderService (`src/editor/scene/entities/behaviour-order.service.ts`)

This service manages the ordered list of `EntityBehaviour` instances attached to an entity, controlling both the inspector display order and the runtime execution order.

## Look here to
- determine if a specific `EntityBehaviour` can be moved up or down in the inspector view
- implement the logic for moving an `EntityBehaviour` past an adjacent one, ensuring undo/redo capability
- understand how the final execution order of behaviours is established and applied to an entity
- find the source for the `MoveStep` type definition

## Not here
- The definition of `EntityBehaviour`: found in `omega-game-engine`.
- The core scene object structure or entity retrieval: handled by `EditorService` ([editor/core/editor.service.md]).
- The mechanism for recording and applying history actions: handled by `SceneHistoryService` ([editor/scene/history/scene-history.service.md]).
- Internationalization strings used for history labels: defined in `i18n/i18n.md`.

## How it works
### Moving a Behaviour
1. Call `move(behaviour, step, name)` to initiate the move.
2. Identify the entity (`behaviour.parent`) and the adjacent behaviour (`other`) using `beside(behaviour, step)`. If either is missing, exit.
3. Determine the current order of behaviours (`before`) and calculate the new order (`after`) by inserting the behaviour's UUID at the correct position relative to `other.uuid`.
4. Call `arrange(entity.uuid, after)` to physically reorder the behaviours in the entity's list.
5. Record the action in history using `this.history.record`, providing the move label, an undo function (reverting to `before`), and a redo function (applying `after`).

### Determining Adjacent Behaviour
1. Call `beside(behaviour, step)` to find the next or previous behaviour.
2. Filter the entity's behaviours to include only those that are not terrain parts, or are the behaviour itself, using `isTerrainPart`.
3. Find the index of the input `behaviour` within this filtered list.
4. Return the element at `index + step` from the filtered list, or `undefined` if out of bounds.

### Applying Behaviour Order
1. Call `arrange(entityId, order)` to enforce a specific order on an entity.
2. Retrieve the entity from `this.editor.scene?.objects` using `entityId`. If not found, exit.
3. Define a helper function `place` that maps each behaviour to its index in the provided `order` array, defaulting to the end of the list if not present.
4. Sort the entity's `behaviours` array using the difference of the `place` values.
5. Emit the `onSceneUpdated` event on `this.editor` with the updated scene.

## Changing it
### Modifying the Move Logic
1. Adjust the calculation within `move` to change how the insertion index is determined in `after.splice()`.
2. Ensure the `undo` and `redo` functions passed to `this.history.record` correctly reflect the state before and after the change.
3. Verify that `arrange` correctly updates the entity's behaviour list and emits `onSceneUpdated` on `EditorService`.

### Changing the Definition of "Visible" Behaviours
1. Modify the logic inside `beside` to change the filtering criteria used in `entity?.behaviours.filter(...)`.
2. If the filtering logic changes, ensure that `isTerrainPart` (from `./terrain-parts`) is updated or that the new filtering logic is robust against terrain parts.

## Contracts & pitfalls
- The `move` function relies on `behaviour.parent` existing and being a valid object within `this.editor.scene?.objects`.
- The `arrange` function assumes that the `order` array contains UUIDs that correspond to existing behaviours on the entity.
- The `beside` method relies on `isTerrainPart` correctly identifying terrain parts; if this function changes, the adjacency logic breaks.
- The `move` operation is transactional via `SceneHistoryService`; any failure in `arrange` after recording history could leave the state inconsistent if not handled externally.

## Configuration
No configuration.
