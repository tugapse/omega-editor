# SceneDirtyService (`src/editor/services/scene-dirty.service.ts`)

This service tracks whether the currently open scene has unsaved changes, managing the visual indicator (e.g., a dot next to the scene name) and updating the browser tab title.

## Look here to
- How do I trigger a scene change to mark the scene as dirty?
- Where is the logic for updating the browser tab title based on the dirty state?
- How can I monitor changes specifically within the inspector fields?
- What triggers the `markDirty()` state when the scene history advances?

## Not here
- The definition of what constitutes a scene update: handled by `EditorService` ([./editor.service.md](/src/editor/services/editor.service.md)).
- The mechanism for managing scene history versions: handled by `SceneHistoryService` ([./scene-history.service.md](/src/editor/services/scene-history.service.md)).

## How it works
### Initialization and Event Subscription
1. The service subscribes to `editorService.onSceneUpdated` and `editorService.sceneEdited`, calling `markDirty()` upon receipt.
2. An `effect` monitors `history.version()`; if the version is greater than 0, `markDirty()` is called.
3. A second `effect` monitors the `dirty` signal; it reads the current `document.title`, prepends '● ' if `dirty()` is true, and sets the new title.

### Watching Inspector Changes
1. `watchInspector(root: HTMLElement)` attaches 'change' and 'input' event listeners to the provided `root` element.
2. If the event target is an input, select, or textarea, `markDirty()` is called.
3. The returned function removes these listeners, allowing cleanup.

## Changing it
### Modifying the definition of a "dirty" state
1. Modify the logic inside `markDirty()` or the event handlers subscribed to `editorService.onSceneUpdated` or `editorService.sceneEdited` to include new conditions for marking the scene as dirty.
2. If the change relies on inspector input, update the logic within `watchInspector` to target different HTML elements or event types.

### Changing the browser title indicator
1. Modify the second `effect` within the constructor to change how the `document.title` is constructed when `dirty()` is true or false.

## Contracts & pitfalls
- The service relies on `EditorService` emitting `onSceneUpdated` and `sceneEdited` events to correctly track structural and editing changes.
- `watchInspector` must be called with the correct root element of the inspector panel to capture all relevant field changes.
- The browser title update relies on the specific format `● ` being used as the prefix when dirty.

## Configuration
No configuration.
