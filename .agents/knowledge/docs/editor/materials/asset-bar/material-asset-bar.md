# MaterialAssetBar (`src/editor/materials/asset-bar/material-asset-bar.ts`)

This component provides UI controls above a material in the inspector, allowing users to save the material to disk, save it as a new file, or create an instance of it within the scene.

## Look here to
- Where to find the logic for saving the current material asset to the project files?
- How to trigger the creation of a new, shareable material file from the current material?
- How to create a scene instance of the material currently being inspected?
- What determines if the material being inspected is actually a file asset?

## Not here
- The definition of `ColorMaterial` or `MeshRendererBehaviour` (omega-game-engine).
- The specific logic for file system operations (MaterialFilesService).
- The full implementation of scene state changes (EditorService).

## How it works
### Saving the material asset
1. `save()` is called, which checks for a `project` ID via `explorer.projectId()`.
2. If a project exists, `run()` is called to set `busy` to true.
3. `files.save(project, this.material())` persists the material.
4. `explorer.notify()` is called upon success.
5. `run()` sets `busy` to false.

### Saving material as a new file
1. `saveAsFile()` is called, checking for a `project` ID.
2. `run()` is called to set `busy` to true.
3. `files.create(project, '', material.name || tr('label.new_material_name'), material)` creates the new asset.
4. `shareMaterial(this.editor.scene, material, created.uri)` links the new asset to the scene.
5. `editor.onSceneUpdated.emit()` and `editor.sceneEdited.emit()` notify listeners.
6. `explorer.notify()` reports the creation path.

### Creating a scene instance
1. `makeInstance()` checks if `renderer()` returns a valid `MeshRendererBehaviour` linked to the material.
2. If valid, `run()` is called.
3. `instanceMaterial()` creates the step/instance using the renderer and GL context.
4. `history.record()` saves the undo/redo actions for the instance step.
5. `editor.sceneEdited.emit()` and `editor.inspectAgain.emit()` update the editor state.

## Changing it
### Modifying save failure notification
1. Change the error message passed to `explorer.notify()` within the `catch` block of `run()`.
2. Ensure the `tr('error.material_save_failed', ...)` translation key is correct in `../materials.i18n`.

### Changing the new material name default
1. Update the default name string used in `saveAsFile()`: `tr('label.new_material_name')`.
2. Verify the translation key in `../materials.i18n`.

## Contracts & pitfalls
- The `material` input must be provided (`input.required<ColorMaterial>()`).
- `filePath()` relies on `ASSET_URI_PREFIX` from [editor/assets/texture-refs.md] to correctly identify file assets.
- `save()` and `saveAsFile()` require a valid `project` ID from `explorer.projectId()`.
- `makeInstance()` requires the inspected behaviour to be an instance of `MeshRendererBehaviour` and for its shader to reference the current material.
- All save/instance operations are wrapped in `run()` to manage the `busy` signal and catch errors, logging to console and notifying the explorer.

## Configuration
No configuration.
