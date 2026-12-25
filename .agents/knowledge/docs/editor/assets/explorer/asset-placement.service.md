# AssetPlacementService (`src/editor/assets/explorer/asset-placement.service.ts`)

This service handles the logic for placing various asset types—prefabs, images, and audio files—into the active scene from the Asset Explorer interface.

## Look here to
- How do I place a model file when it doesn't have a pre-existing prefab?
- Where is the logic to place an image asset as a sprite in the scene?
- How is an audio file placed as a new entity in the scene?
- What controls the placement location when dropping an asset (world coordinates vs. camera front)?
- How can I check if a given file entry is valid for placement?

## Not here
- The definition of `FileEntry`: located in [./asset-paths.md](/src/editor/assets/explorer/asset-paths.md).
- The specific implementation of model importing: handled by [ModelImportService](/src/editor/assets/explorer/model-import.service.md).
- The underlying scene graph manipulation: managed by [EditorService](/src/editor/core/editor.service.md) and [SceneTreeService](/src/editor/scene/tree/scene-tree.service.md).

## How it works
### Placing a Prefab or Model
1. `place(file, parent, at)` is called.
2. If `file` is an audio file, it calls `placeSound`.
3. If `file` is an image, it calls `placeSprite`.
4. If `file` is importable by `ModelImportService`, it attempts to get a prefab via `this.imports.prefabFor(file)`.
5. If no prefab exists, it shows a loading status, calls `this.imports.importModel(file)`, and if successful, creates a temporary prefab object.
6. It then calls `placePrefab` with the prefab data.
7. If not importable, it calls `placePrefab` directly using the `file` entry.
### Placing a Prefab
1. `placePrefab(prefab, parent, at)` is called.
2. It checks for the existence of `this.editorService.scene` and `this.editorService.gl`.
3. It shows a loading status.
4. It reads the prefab data using `this.imports.readPrefab(prefab)`.
5. It instantiates the prefab using `Prefabs.instantiate`, using `parent` or `null` for the parent.
6. It calls `this.settle` to position and register the entity.
7. It hides the loading status.
### Placing a Sound
1. `placeSound(file, parent, at)` is called.
2. It checks for the existence of `this.editorService.scene`.
3. It creates an `AudioEntities.createEmitter` using the file name.
4. It sets the parent if provided, adds the entity to the scene, and calls `this.settle`.
### Placing a Sprite
1. `placeSprite(file, parent, at)` is called.
2. It checks for the existence of `this.editorService.scene` and `this.editorService.gl`.
3. It retrieves project settings via `this.projectSettings.settings()`.
4. It creates the entity using `SpriteDefaults.prepareEntity` with the asset URI and project settings.
5. It sets the parent if provided, adds the entity to the scene, and calls `this.settle`.
6. If no parent is provided, it adjusts the entity's world position to be on the XY plane.

## Changing it
### Changing how models are imported and placed
1. Modify the logic within `place` to change the condition under which `this.imports.prefabFor(file)` is called.
2. If the import logic needs to change, update the implementation in [ModelImportService](/src/editor/assets/explorer/model-import.service.md).
3. Ensure that the structure of the object returned by `this.imports.importModel` is compatible with the structure expected by `placePrefab`.
### Changing the default placement behavior for dropped assets
1. Modify the `this.settle` method to alter the fallback placement logic when `parent` is null.
2. If you want to change the camera reference, update the dependency injection for `this.editorService` or modify the call to `FrontPlacement.place` within `this.settle`.
3. If you want to change how the world position is set when `at` is provided, modify the first conditional check in `this.settle`.

## Contracts & pitfalls
- The `place` method returns `null` if `this.editorService.scene` or `this.editorService.gl` is unavailable when attempting to place a prefab or sprite.
- When importing a model, the `finally` block in `place` ensures `this.loading.hide()` is called even if `this.imports.importModel` throws an error.
- `placeSprite` assumes that if `parent` is null, the resulting entity's world position should be set to (x, y, 0) based on the initial XY plane coordinates.
- The `settle` method emits events on `this.editorService.onSceneUpdated` and `this.sceneTree.onEntitySelected` upon successful placement.

## Configuration
No configuration.
