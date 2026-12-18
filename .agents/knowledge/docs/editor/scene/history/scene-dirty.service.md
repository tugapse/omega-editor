# SceneDirtyService (`src/editor/scene/history/scene-dirty.service.ts`)

This service manages the state of whether the currently open scene contains unsaved changes, synchronizing this state across scene updates, history changes, and inspector field edits.

## Look here to
- Determine if the scene is currently marked as dirty (unsaved changes).
- Implement logic to trigger `markDirty()` when the scene structure changes via `onSceneUpdated`.
- Find out how changes in the scene history version affect the dirty state.
- Implement the mechanism to watch an HTMLElement for changes in inspector fields.
- Change the browser tab title to reflect the dirty state.

## Not here
- The core logic for scene structure updates: handled by `EditorService` ([editor/core/editor.service.md](/editor/core/editor.service.md)).
- The logic for scene history versioning: handled by `SceneHistoryService` ([./scene-history.service.md](/editor/scene/history/scene-history.service.md)).
- The actual saving mechanism: this service only tracks the *need* to save.

## How it works
### Initialization and State Tracking
1. The service initializes by subscribing to `editorService.onSceneUpdated` and `editorService.sceneEdited`, both of which call `markDirty()`.
2. An `effect` monitors `history.version()`; if the version is greater than 0, it calls `markDirty()`.
3. A second `effect` reads `this.dirty()` and updates `document.title` by prepending '● ' if the scene is dirty.

### Watching Inspector Fields
1. The `watchInspector(root)` method attaches 'change' and 'input' event listeners to the provided `root` element.
2. If the event target is within an `input`, `select`, or `textarea`, the `onChange` handler calls `markDirty()`.
3. The method returns a cleanup function that removes these listeners.

## Changing it
### Modifying the dirty state based on a new event source
1. Add a subscription to the new event source within the `constructor`.
2. Call `this.markDirty()` inside the subscription callback.
3. If the new event source requires cleanup, ensure the cleanup logic is managed appropriately (e.g., within a lifecycle hook or by returning a cleanup function).

### Changing how inspector changes are detected
1. Modify the `onChange` function inside `watchInspector(root)` to check for a different set of HTML elements or attributes.
2. Update the event listeners attached in `watchInspector(root)` if the event type needs to change (e.g., adding 'focus' listener).

## Contracts & pitfalls
- The `dirty` signal must be set to `false` explicitly via `markClean()` after a successful save or load operation.
- The `watchInspector` method relies on the provided `root` element being the correct container for inspector fields.
- The browser title update relies on the format `● ` being correctly stripped from the base title.
- The service assumes that any emission from `onSceneUpdated` or `sceneEdited` constitutes a change requiring a dirty state.

## Configuration
No configuration.
