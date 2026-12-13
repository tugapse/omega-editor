# PrefabLinkService (`src/editor/components/asset-explorer/prefab-link.service.ts`)

This service manages the synchronization between prefab assets and their instances within a scene, handling reading, refreshing, storing overrides, and applying changes back to the source prefab.

## Look here to
- How to read a prefab asset using its URI (`read`).
- The flow for updating all instances when a prefab definition changes (`refreshScene`).
- How to capture instance-specific changes before saving a scene (`storeOverrides`).
- The process for reverting an instance's changes back to the prefab state (`revert`).
- The steps required to push an instance's changes into its source prefab (`applyToPrefab`).
- How to remove the link between an instance and its prefab (`unlink`).

## Not here
- The definition of `PrefabData` or `SceneEntity`: These types are imported from `omega-game-engine`.
- The implementation of asset content reading/writing: Handled by `AssetService` ([app/api/services/asset.service.md]).
- The logic for extracting asset IDs from URIs: Handled by `assetIdFromUri` ([editor/scene/texture-refs.md]).

## How it works
### Reading a Prefab
1. Call `read(uri)`: Extracts ID from `uri` using `assetIdFromUri`.
2. Checks for active project ID via `this.state.activeProject()?.id`.
3. Calls `this.api.getTextAssetContent(projectId, id)` via `firstValueFrom`.
4. Parses JSON and returns `PrefabData` if `isPrefabData(data)` is true, otherwise returns `null`.

### Refreshing Scene Instances
1. Call `refreshScene(scene)`: Checks if the scene has any instances using `scene.objects.some((e) => isPrefabInstance(e))`.
2. If instances exist, calls `refreshPrefabInstances(gl, scene, (uri) => this.read(uri))`.
3. If `rebuilt.length` is greater than zero, emits `this.editor.onSceneUpdated.emit(scene)`.
4. Returns the count of rebuilt instances.

### Storing Overrides Before Save
1. Call `storeOverrides(scene)`: Filters scene objects to find instances (`roots`).
2. Iterates over `roots`, using a `cache` map to concurrently read prefab data via `this.read(root.prefabUri)`.
3. For each root, calls `updateInstanceOverrides(root, data)` once the prefab data is available.

### Reverting an Instance
1. Call `revert(root)`: Reads the prefab data using `this.read(root.prefabUri)`.
2. If data, scene, and GL context are available, calls `refreshPrefabInstance(gl, scene, root, data, { previous: data, keep: 'rootTransform' })`.
3. Calls `this.afterChange(scene, fresh)` on the returned entity.
4. Returns the fresh entity or `null` on failure.

### Applying Instance Changes to Prefab
1. Call `applyToPrefab(root)`: Extracts asset ID and checks for project/prefab data availability.
2. Reads the previous prefab state using `this.read(root.prefabUri)`.
3. Creates the next prefab state using `prefabFromInstance(root, previous)`.
4. Updates the raw asset content via `this.api.updateRawAssetContent` using the new state.
5. Iterates over all other instances of the same prefab in the scene.
6. For each other instance, calls `refreshPrefabInstance` using the new prefab state (`next`), adjusting the `keep` flag based on whether it is the original root instance.
7. Calls `this.afterChange(scene, selected)` on the resulting entity.

## Changing it
### Modifying Prefab Reading Logic
1. Change the logic inside `read(uri)` to handle different asset types instead of relying solely on `isPrefabData`.
2. Ensure `assetIdFromUri` correctly extracts the ID for the new asset type if necessary.
3. Update the error handling in the `try...catch` block if new failure modes are introduced.

### Changing Instance Update Behavior on Scene Open
1. Modify the callback passed to `refreshPrefabInstances` within `refreshScene(scene)` if the logic for determining which instances need rebuilding changes.
2. Adjust the condition `!scene.objects.some((e) => isPrefabInstance(e))` if the definition of a relevant instance changes.

## Contracts & pitfalls
- `read(uri)` returns `null` if the asset is gone or not a prefab, which is relied upon by `overrideCount` and `applyToPrefab`.
- `applyToPrefab` requires the scene, GL context, and previous prefab data to be present; otherwise, it returns `null`.
- `revert` relies on `refreshPrefabInstance` to correctly handle the `keep: 'rootTransform'` option when reverting.
- `afterChange` emits events on `this.editor.onSceneUpdated` and `this.sceneTree.onEntitySelected`, which external systems depend on for UI synchronization.

## Configuration
No configuration.
