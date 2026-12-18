# PrefabLinkService (`src/editor/assets/explorer/prefab-link.service.ts`)

This service manages the synchronization between instantiated prefab entities within a scene and their original prefab definitions, handling updates, overrides, and linking state.

## Look here to
- How to read the data for a specific prefab asset using its URI.
- How to force all prefab instances in an open scene to update if their source prefab has changed.
- What steps are required to save an instance's unique overrides back into its source prefab.
- How to revert an instance's local changes back to the state defined by its prefab.
- How to apply an instance's local changes to update the source prefab and refresh all related instances.
- How to break the link between a scene entity and its prefab definition.

## Not here
- The core logic for reading asset content: handled by the asset service ([app/api/services/asset.service.md](app/api/services/asset.service.md)).
- The definition of what constitutes a prefab or scene structure: defined in `omega-game-engine`.
- The mechanism for emitting scene updates: handled by the editor service ([editor/core/editor.service.md](editor/core/editor.service.md)).

## How it works
### Reading a Prefab
1. The `read(uri)` method extracts the asset ID from the input URI using `TextureRefs.assetId(uri)`.
2. It retrieves the active project ID from `EditorStateService`.
3. It calls `AssetService.getTextAssetContent` to fetch the raw content.
4. The content is parsed as JSON, and if it matches `Prefabs.isData`, the `PrefabData` is returned; otherwise, `null` is returned.

### Refreshing Scene Instances
1. `refreshScene(scene)` checks if the editor has a GL context and if the scene contains any prefab instances.
2. It calls `PrefabInstances.refreshAll` using the service's `read` method as the data provider.
3. If any instances are rebuilt, it emits `editor.onSceneUpdated` for the scene.

### Storing Overrides Before Save
1. `storeOverrides(scene)` filters scene objects to find prefab instances.
2. It iterates through these roots, using a `Map` cache to fetch `PrefabData` only once per unique `prefabUri` via `this.read()`.
3. For each root, it calls `PrefabInstances.updateOverrides` with the fetched prefab data.

### Reverting an Instance
1. `revert(root)` first reads the prefab data for the instance.
2. It calls `PrefabInstances.refresh` with the instance, the scene, and the prefab data, specifying `{ previous: data, keep: 'rootTransform' }`.
3. It calls `this.afterChange` on the resulting fresh entity.

### Applying Changes to Prefab
1. `applyToPrefab(root)` reads the initial prefab data (`previous`).
2. It creates the next prefab state using `Prefabs.fromInstance(root, previous)`.
3. It updates the raw asset content via `AssetService.updateRawAssetContent`.
4. It then iterates over all other instances of the same prefab in the scene, calling `PrefabInstances.refresh` for each, using the updated prefab data (`next`).
5. It calls `this.afterChange` on the selected entity.

### Unlinking an Instance
1. `unlink(root)` directly modifies the `root` entity by setting `prefabUri`, `prefabIds`, `prefabOverrides`, and `prefabHash` to empty/null values.
2. It calls `this.afterChange` on the scene.

## Changing it
### Modifying how prefab data is fetched
1. Update the logic inside `read(uri)` if the asset ID extraction needs to change, referencing `TextureRefs.assetId(uri)`.
2. If the project ID retrieval needs to change, modify the call to `this.state.activeProject()?.id` using the state service ([editor/core/editor-state.service.md](editor/core/editor-state.service.md)).

### Changing the refresh behavior upon scene open
1. Modify the condition in `refreshScene(scene)` to alter when `PrefabInstances.refreshAll` is called (e.g., checking for specific entity types instead of just `PrefabInstances.is(e)`).
2. If the scene update notification needs to change, modify the call to `this.editor.onSceneUpdated.emit(scene)` using the editor service ([editor/core/editor.service.md](editor/core/editor.service.md)).

## Contracts & pitfalls
- `read(uri)` returns `null` if the asset ID cannot be determined or if the project is not active.
- `applyToPrefab(root)` requires the existence of a valid GL context (`this.editor.gl`) and an active project ID to succeed.
- When calling `revert(root)`, the resulting entity's state depends on the specific options passed to `PrefabInstances.refresh`.
- `unlink(root)` modifies the entity in place; this change is propagated via `afterChange`.

## Configuration
No configuration.
