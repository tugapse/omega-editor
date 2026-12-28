# AnimatorClips (`src/editor/inspectors/animator-clips/animator-clips.ts`)

This component manages the display, selection, and manipulation of animation clips available to an `Animator` instance within the editor interface.

## Look here to
- How to trigger a preview of a specific animation clip using `preview(index: number)`?
- Where is the logic to add all clips from a dropped model file?
- How to rename a clip and ensure uniqueness across all clips?
- What triggers the refresh of the clip list when the animator state changes?
- How does the component handle drag-and-drop operations for model files?

## Not here
- The core logic for loading project assets: handled by `AssetService` ([app/api/services/asset.service.md]).
- The definition of what constitutes a model file: checked using `IMPORTABLE_MODEL` ([editor/assets/explorer/model-import.service.md]).
- The mechanism for playing a clip in the scene view: handled by `AnimatorPreview` and `AnimationSession` ([editor/animation/animation-session.service.md]).

## How it works
### Initializing and Loading Models
1. The component initializes by injecting necessary services (`AssetService`, `EditorService`, etc.).
2. `loadModels()` is called (triggered by setting the `behaviour` input) to fetch all assets for the active project via `AssetService.listAssets()`.
3. Assets matching model or animation patterns are filtered, and their URIs/names are stored in the `names` map and the `models` signal.
4. `refresh()` is called after models are loaded to populate the initial `rows` signal.

### Updating Clip State
1. The `behaviour` input setter triggers `refresh()` and `loadModels()`.
2. `refresh()` iterates over `animator.clipUris`. For each URI, it attempts to fetch the model via `Resources.for(this.editor.gl).getModel(part.modelUri)` to retrieve the clip's original name (`own`).
3. If successful, the `rows` signal is updated with the `own` name.
4. `apply()` is called to synchronize the UI state with the animator's current state, potentially calling `ClipReload.of(this.animator)` if the panel is currently previewing.

### Adding Clips from a File
1. `addFile(file: ModelFile)` is called, typically after a successful drop or selection.
2. If the file name matches `ANIMATION`, the clip is added directly using `AnimatorClipList.add()`.
3. If it's a model file, `Resources.for(this.editor.gl).getModel(file.uri)` is awaited to get the model data.
4. The model's clips are processed using `ClipNames.forFile()` to generate unique names.
5. The model's clip URIs and names are appended to `this.animator.clipUris` and `this.animator.clipNames`.
6. `this.apply()` is called to update the view.

## Changing it
### Modifying clip naming logic
1. Update the `ClipNames.unique` function within `rename()` if the uniqueness constraint needs to change.
2. If the logic for deriving the file name from the model needs adjustment, modify the call to `ClipNames.forFile` inside `addFile()`.
3. Ensure that if `ClipNames.stem` is used for file-based clips, it aligns with naming conventions used elsewhere.

### Changing how model clips are loaded
1. Modify the `try...catch` block within `refresh()` to handle specific resource loading errors instead of silently catching them.
2. If the engine's model loading mechanism changes, update the call to `Resources.for(this.editor.gl).getModel(part.modelUri)` in `refresh()`.

## Contracts & pitfalls
- The `behaviour` input must be provided and must be an instance of `Animator`.
- The `refresh()` method relies on `Resources.for(this.editor.gl).getModel()` succeeding for every clip URI to populate the `own` name; failures are currently swallowed.
- `rename()` relies on `ClipNames.unique` to prevent name collisions; if this utility fails or is bypassed, names may conflict.
- The `onDrop` handler requires the dropped asset to pass validation checks against `IMPORTABLE_MODEL` or `ANIMATION` regexes.
- The `apply()` method ensures that if `animation.previewing()` is true, `ClipReload` is used, otherwise `animator.reloadClips()` is used.

## Configuration
No configuration.
