# AssetPlacementService (`src/editor/assets/explorer/asset-placement.service.ts`)

This service handles the logic for placing assets—prefabs, models, and audio files—into the active scene from the Asset Explorer via double-click or drag-and-drop.

## Look here to
- How do I place a prefab asset into the scene?
- What is the workflow for importing a model that doesn't have a pre-existing prefab?
- How is an audio file placed as a sound emitter in the scene?
- Where do I modify the logic for placing an entity at a specific world position versus in front of the camera?
- How can I check if a given file entry is valid for placement?

## Not here
- The definition of a `FileEntry` structure: defined in `./asset-paths`.
- The specific implementation of model importing: handled by `ModelImportService` ([./model-import.service.md](/src/editor/assets/explorer/model-import.service.md)).
- The logic for creating sound entities: handled by `AudioEntities` ([./audio-entities.md](/src/editor/scene/entities/audio-entities.md)).
- The mechanism for scene updates and entity selection events: managed by `EditorService` ([@editor/core/editor.service.md](/src/editor/core/editor.service.md)) and `SceneTreeService` ([./scene-tree.service.md](/src/editor/scene/tree/scene-tree.service.md)).

## How it works
### Placing an asset
1. `place(file, parent, at)` is called.
2. If `AudioEntities.isAudioFile(file)` is true, it calls `placeSound(file, parent, at)`.
3. If `ModelImportService.isImportable(file.name)` is true:
    a. It attempts to get a prefab via `this.imports.prefabFor(file)`.
    b. If no prefab exists, it shows a loading status, calls `this.imports.importModel(file)`, and if successful, creates a temporary prefab object.
    c. It then calls `placePrefab(prefab, parent, at)`.
4. Otherwise, it calls `placePrefab(file, parent, at)` directly.

### Placing a prefab
1. `placePrefab(prefab, parent, at)` is called.
2. It checks for the existence of `this.editorService.scene` and `this.editorService.gl`.
3. It shows a loading status.
4. It reads the prefab data using `this.imports.readPrefab(prefab)`.
5. It instantiates the prefab using `Prefabs.instantiate(gl, scene, data, { prefabUri: \`asset://${prefab.id}\`, parent: parent ?? null })`.
6. It calls `settle(root, parent, at)` to position and select the entity.
7. It hides the loading status.

### Placing a sound
1. `placeSound(file, parent, at)` is called.
2. It checks for an active scene.
3. It creates an entity using `AudioEntities.createEmitter(AudioEntities.clipName(file.name), file)`.
4. If `parent` is provided, it sets the entity's parent transform.
5. It adds the entity to the scene and calls `settle(entity, parent, at)`.

### Settling the entity placement
1. `settle(root, parent, at)` is called.
2. If `parent` is null and `at` is provided, the entity's world position is set using `root.transform.setWorldPosition(at[0], at[1], at[2])`.
3. Otherwise (if no parent and no world position provided), `FrontPlacement.place(root, this.editorService.scene, this.editorService.camera)` is called.
4. The scene update event is emitted via `this.editorService.onSceneUpdated.emit(this.editorService.scene!)`.
5. The entity selection event is emitted via `this.sceneTree.onEntitySelected.emit(root)`.

## Changing it
### Changing the default placement behavior (World vs. Camera)
1. Modify the logic inside `settle` to change the condition under which `FrontPlacement.place` is called versus when `root.transform.setWorldPosition` is called.
2. Ensure that if `at` is provided, the world position logic takes precedence over camera placement.

### Modifying model import fallback
1. Adjust the condition in `place` to change when `this.imports.prefabFor(file)` is called versus when the import process is triggered.
2. If changing the import failure message, update the string used in `try...catch` block within `place`.

## Contracts & pitfalls
- The `place` method relies on `ModelImportService.isImportable(file.name)` to correctly classify models that require prefab generation.
- `placePrefab` requires both `this.editorService.scene` and `this.editorService.gl` to be non-null to proceed.
- `settle` relies on `this.editorService.camera` being available when placing in front of the camera.
- The `place` method returns `null` if placement fails at any stage, which downstream consumers must handle.

## Configuration
No configuration.
