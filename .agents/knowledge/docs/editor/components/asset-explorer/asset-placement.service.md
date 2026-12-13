# AssetPlacementService (`src/editor/components/asset-explorer/asset-placement.service.ts`)

This service manages the logic for placing assets, specifically prefabs and models (via their prefabs), into the active scene from the Asset Explorer interface.

## Look here to
- determine if a file entry is valid for placement using `isPlaceable` or `isPlaceableModel`.
- understand the flow for placing a model when it requires an import to generate a prefab.
- find out how to place an asset at a specific world position (`at`) versus relative to the editor camera.
- see how the scene and scene tree are updated after a successful placement using `placePrefab`.

## Not here
- The definition of what constitutes a placeable file entry (`FileEntry` structure) is in [./asset-paths.md](/src/editor/components/asset-explorer/asset-paths.md).
- The underlying mechanism for reading prefab data is handled by `ModelImportService` ([./model-import.service.md](/src/editor/components/asset-explorer/model-import.service.md)).
- The specific implementation of instantiating prefabs using OpenGL context is in `omega-game-engine`.

## How it works
### Placing a Model
1. Call `place(file, parent, at)` with a model file.
2. Check if `isImportableModel(file.name)` is true.
3. Attempt to retrieve an existing prefab using `this.imports.prefabFor(file)`.
4. If no prefab exists, show loading status via `this.loading.show()`.
5. Call `this.imports.importModel(file)` to generate the prefab.
6. If import succeeds, create a new `FileEntry` representing the prefab and proceed to step 7.
7. If import fails, throw an error and hide loading status.
8. Call `placePrefab(prefab, parent, at)` with the newly created or retrieved prefab.

### Placing a Prefab
1. Call `placePrefab(prefab, parent, at)`.
2. Retrieve the active scene and GL context from `this.editorService`. If either is missing, return `null`.
3. Show loading status via `this.loading.show()`.
4. Call `this.imports.readPrefab(prefab)` to get asset data.
5. Instantiate the prefab using `instantiatePrefab(gl, scene, data, { prefabUri: ... })` to get the `root` entity.
6. If `parent` is null and `at` is provided, set the world position of `root.transform` using `at`.
7. Otherwise, if `parent` is null, call `this.placeInFrontOfCamera(root)` to position it relative to the camera.
8. Emit scene update event via `this.editorService.onSceneUpdated.emit(scene)`.
9. Emit entity selection event via `this.sceneTree.onEntitySelected.emit(root)`.
10. Hide loading status via `this.loading.hide()`.

### Positioning in Front of Camera
1. Called internally by `placePrefab` when no parent is specified and no world position is given.
2. Retrieve the editor camera from `this.editorService`.
3. Calculate the camera's eye position and forward vector.
4. Calculate the flat magnitude of the forward vector.
5. Set the local position of the `root.transform` to be 4 meters in front of the camera's eye position, keeping the Y coordinate at 0.

## Changing it
### Changing the default placement distance
1. Modify the hardcoded value `4` in the `placeInFrontOfCamera` method.
2. If this distance needs to be configurable, introduce a configuration setting read by `AssetPlacementService` and update the call site in `placeInFrontOfCamera`.

### Altering model placement behavior
1. Modify the logic inside `place` to change how `prefabFor` or `importModel` is called for a model file.
2. If the model import process needs to be bypassed entirely, update the conditional check involving `isImportableModel(file.name)`.

## Contracts & pitfalls
- The `place` method throws an error if model import fails, which must be handled by the caller.
- `placePrefab` relies on `this.editorService.scene` and `this.editorService.gl` being non-null before proceeding.
- The `placeInFrontOfCamera` calculation assumes the camera exists and has valid transform data.
- The `place` method assumes that if `isImportableModel(file.name)` is true, the model can be successfully converted to a prefab via `this.imports.importModel(file)`.

## Configuration
No configuration.
