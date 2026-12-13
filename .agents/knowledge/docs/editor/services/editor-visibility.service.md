# EditorVisibilityService (`src/editor/services/editor-visibility.service.ts`)

This service manages editor-specific visibility and locking states for entities within a scene, controlling rendering and selection behavior in the editor viewport.

## Look here to
- How to programmatically hide or unhide an entity and its descendants in the editor.
- Where to find the current set of entities marked as hidden or locked.
- How to ensure entity `show` properties are correct when serializing the scene data.
- How to check if an entity or any of its ancestors are locked for viewport picking.

## Not here
- The definition of `Scene` or `SceneEntity`: these come from `omega-game-engine`.
- The logic for traversing the entity hierarchy: this is handled by `subtreeWithTransient` in [editor/scene/entity-tree.md](/editor/scene/entity-tree.md).
- The core scene management logic: this is delegated to `EditorService` ([./editor.service.ts](/src/editor/services/editor.service.ts)).

## How it works
### Initialization and Scene Updates
1. The service subscribes to `EditorService.onSceneLoaded` and `EditorService.onSceneUpdated`.
2. Upon receiving a scene, the `apply(scene)` method is called to synchronize the editor's hidden/locked state with the scene's current state.

### Toggling Visibility
1. `toggleHidden(entity)` updates the `hidden` signal by adding or removing the entity's UUID.
2. It then calls `apply(scene)` using the current `EditorService.scene` to propagate this change across the scene objects.

### Serialization with Saved Visibility
1. `withSavedVisibility(fn)` is called to run a function (`fn`) while temporarily restoring the entity's original `show` state (stored in `realShow`) for entities that were previously hidden.
2. Inside `withSavedVisibility`, the original `show` values are applied to the affected entities, `fn()` executes, and finally, all affected entities' `show` properties are reset to `false` in the `finally` block.

### Applying State Changes (`apply`)
1. `apply(scene)` first checks if any hidden or realShow states exist; otherwise, it exits.
2. It identifies all entities that are descendants of any entity listed in `this.hidden()` by traversing the scene objects using `subtreeWithTransient`.
3. It iterates over all `scene.objects`:
    a. If an entity is in the calculated `hide` set: if its original `show` was recorded in `realShow`, that value is saved, and the entity's `show` is set to `false`.
    b. If an entity is *not* in the `hide` set but *was* recorded in `realShow`: its `show` is restored from `realShow`, and the entry is removed from `realShow`.

## Changing it
### Modifying how hidden entities affect descendants
1. Modify the logic within `apply(scene)` to change how `hide` is populated from `this.hidden()`.
2. If the traversal logic needs to change, update the call to `subtreeWithTransient` in `apply(scene)`.
3. Ensure that `EditorService.onSceneLoaded` and `EditorService.onSceneUpdated` correctly pass the necessary scene objects to the service.

### Changing the visibility check for picking
1. Modify `isLockedEntity(entity)` to alter the ancestor traversal loop (`for (let e = entity ?? null; e; e = e.transform.parent?.parentEntity ?? null)`).
2. If the definition of "locked" needs to change (e.g., checking a different property), update the logic inside the loop.

## Contracts & pitfalls
- `realShow` relies on the UUIDs remaining consistent across scene loads/updates; rebuilt scenes must maintain entity IDs.
- `withSavedVisibility` assumes that if an entity is in `realShow`, it has a valid `show` value stored, and it relies on the `finally` block to reset state, which must not be bypassed.
- `isLockedEntity` traverses up the parent chain using `e.transform.parent?.parentEntity`, which assumes a valid, connected parent structure in `SceneEntity`.
- The service relies on `EditorService` providing the current `scene` object when `toggleHidden` is called.

## Configuration
No configuration.
