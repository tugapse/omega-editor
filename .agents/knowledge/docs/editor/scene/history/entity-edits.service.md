# EntityEditsService (`src/editor/scene/history/entity-edits.service.ts`)

This service manages the recording and application of changes made to selected entities within the editor, enabling undo/redo functionality for entity modifications.

## Look here to
- How to start tracking entity edits based on user input (mouse/keyboard/input events).
- Where to find the logic for determining if an entity change constitutes a recordable step.
- How to trigger the recording of an edit after a gesture or input sequence finishes.
- What to do when applying a historical state (undo/redo) to entities.
- How to check if a specific entity is currently selected by the editor.

## Not here
- The definition of an `EntityState` or `HistoryEntry` is in `./entity-state` and `./scene-history.service.ts`.
- The mechanism for entity selection is managed by the scene tree service ([editor/scene/tree/scene-tree.service.md](/editor/scene/tree/scene-tree.service.md)).
- The underlying scene and animation state management is handled by the editor service ([editor/core/editor.service.md](/editor/core/editor.service.md)) and animation preview service ([editor/animation/preview/animation-preview.service.md](/editor/animation/preview/animation-preview.service.md)).

## How it works
### Starting Edit Tracking
1. `start()` is called to initialize listeners: It sets up event listeners for `pointerdown`, `pointerup`, `pointercancel`, `dragend`, `drop`, `keydown`, `keyup`, `input`, and `change` on the window.
2. It subscribes to `this.editor.sceneEdited` and `this.editor.onSceneUpdated` to mark edits.
3. It subscribes to `this.tree.onEntitySelected` to track the currently picked entity.
4. `this.history.beforeStep(() => this.settle())` is registered to ensure cleanup/settling occurs when history operations are performed.

### Recording a Change
1. A user interaction starts, triggering `begin()` (e.g., on `pointerdown` or `keydown` if not already pressed).
2. `begin()` calls `read()` to capture the initial `before` state and sets `this.version` from `this.history.version()`.
3. User interaction continues, triggering `soon(wait)` based on input type (`TYPING` for typing, `SOON` for pointer events).
4. When interaction pauses, `soon()` calls `look()`.
5. `look()` checks for active playback (`this.host.host?.playing`) or version mismatch. If valid, it compares the current state (`after`) against the recorded `before` state.
6. If changes are detected and the edit is not trivial, `record()` is called.
7. `record()` checks if the current change is a continuation of the last recorded step (`last`). If so, it updates `last.after`. Otherwise, it creates a new `Step`, records it via `this.history.record(step.entry)`, and updates `this.last`.

### Applying a State (Undo/Redo)
1. `flush()` is called to finalize recording and retrieve the latest `HistoryEntry`.
2. `apply(states)` is called with the target `EntityState[]`.
3. It finds the corresponding `SceneEntity` objects using `this.find()`.
4. It uses `EntityRestorer` to restore the entities to the target states via `this.animation.atRest()`.
5. It emits `this.restored` for each modified entity.
6. It emits `this.editor.terrainHistoryChanged` if ground behaviours were modified.
7. It calls `this.rest()` to clear temporary tracking variables.

## Changing it
### Modifying the debounce timing for edits
1. Adjust the constant `SOON` or `TYPING` at the top of the file.
2. If the change affects how long the system waits for input, ensure that any related UI feedback mechanisms are updated to reflect the new timing.

### Changing which events trigger edit tracking
1. Modify the event listeners registered in `start()` by changing the `names` array passed to the `on` helper function.
2. If a new event type is added, ensure that the corresponding logic within `soon()` (e.g., which wait time to use) is implemented.

## Contracts & pitfalls
- The service relies on `this.editor.scene` being present and non-null when `read()` is called, otherwise it returns `null`.
- `look()` will reset `this.before` if `this.history.version()` does not match `this.version`, meaning concurrent history operations can invalidate ongoing edits.
- `record()` assumes that if the field matches and the last entry matches, the new state is a continuation of the old one; otherwise, a new step is created.
- `apply()` throws an error if any entity UUID in the target states cannot be found in the current scene via `this.find()`.
- The `selected()` method assumes that if `this.picked` is set, it represents the single entity selected, which might not always align with `this.menu.selectedEntities()`.

## Configuration
No configuration.
