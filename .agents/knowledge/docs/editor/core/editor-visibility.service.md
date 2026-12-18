# EditorVisibilityService (`src/editor/core/editor-visibility.service.ts`)

This service manages editor-specific visibility and locking states for entities within a scene, controlling whether entities are drawn or selectable in the editor viewport.

## Look here to
- How to check if an entity or any of its descendants are hidden in the editor?
- How to toggle the hidden state of a specific entity?
- What is the mechanism for restoring original entity visibility during serialization?
- How to check if an entity or any of its ancestors are locked, preventing viewport picking?
- How does the service react when a scene is loaded or updated via `EditorService`?

## Not here
- The definition of `Scene` or `SceneEntity`: these come from `omega-game-engine`.
- The structure of the entity hierarchy traversal: handled by `EntityTree` ([editor/scene/entities/entity-tree.md](/editor/scene/entities/entity-tree.md)).
- The core scene management logic: handled by `EditorService` ([./editor.service.md](/editor/core/editor.service.md)).

## How it works
### Scene Initialization and Subscription
1. The service subscribes to `EditorService.onSceneLoaded` and `EditorService.onSceneUpdated`.
2. Upon receiving a scene, the `apply(scene)` method is called to synchronize the editor's hidden/locked states with the scene objects.

### Applying Visibility Rules (`apply`)
1. The service checks if there are any entities marked as hidden (`this.hidden()`) or if the tracking map (`this.realShow`) has entries. If not, it returns early.
2. It identifies all entities that are descendants of any UUID listed in `this.hidden()` by traversing the scene objects using `EntityTree.subtree`.
3. It iterates over all `scene.objects`:
    a. If the entity is in the calculated `hide` set, and it wasn't previously tracked in `this.realShow`, its original `e.show` is saved to `this.realShow`, and `e.show` is set to `false`.
    b. If the entity was previously tracked in `this.realShow` (meaning it was hidden), its `e.show` is restored from `this.realShow`, and the entry is removed from `this.realShow`.

### Restoring Visibility (`withSavedVisibility`)
1. The method checks if a scene exists and if `this.realShow` contains any tracked visibility data. If not, the provided function `fn` runs immediately.
2. It filters `scene.objects` to find entities whose UUIDs are present in `this.realShow`.
3. For these touched entities, `e.show` is temporarily set to the value stored in `this.realShow`.
4. The function `fn` is executed within a `try...finally` block.
5. In the `finally` block, `e.show` is reset to `false` for all touched entities.

## Changing it
### Modifying how hidden entities are propagated to descendants
1. Locate the `apply(scene: Scene)` method in `src/editor/core/editor-visibility.service.ts`.
2. Modify the logic within the loop that iterates over `this.hidden()` to change how the `hide` set is populated, potentially changing the traversal method used from `EntityTree.subtree`.
3. If the traversal logic needs to change fundamentally, update the implementation in `EntityTree` ([editor/scene/entities/entity-tree.md](/editor/scene/entities/entity-tree.md)).

### Changing the mechanism for tracking original visibility
1. Modify the `this.realShow` Map usage within `apply(scene: Scene)` to change what is stored (e.g., storing a different state identifier instead of boolean `e.show`).
2. Update the logic in `withSavedVisibility<T>(fn: () => T)` to correctly read and restore the new state format when executing `fn`.

## Contracts & pitfalls
- `isHiddenInEditor(uuid: string)` relies on `this.realShow` being correctly populated by `apply(scene)` when the entity was previously hidden.
- `isLockedEntity(entity: SceneEntity | null | undefined)` relies on traversing up the parent chain using `e.transform.parent?.parentEntity` correctly reflecting the scene hierarchy.
- `withSavedVisibility` assumes that if an entity is in `this.realShow`, its `e.show` property exists and is mutable on the scene objects.
- The service relies on `EditorService` providing up-to-date `scene` objects when `onSceneLoaded` or `onSceneUpdated` events fire.

## Configuration
No configuration.
