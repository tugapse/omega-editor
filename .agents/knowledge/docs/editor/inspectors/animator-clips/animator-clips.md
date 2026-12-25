# AnimatorClips (`src/editor/inspectors/animator-clips/animator-clips.ts`)

This component manages the display, selection, and manipulation of animation clips available for a specific `Animator` instance within the editor.

## Look here to
- How to trigger a preview of an animation clip by index?
- Where to find the logic for renaming an animation clip?
- How to add clips from a model file dropped onto the component?
- What triggers a full refresh of the clip list when the animator state changes?
- How to ensure clip names are unique when renaming?

## Not here
- Listing all available assets in the project: handled by `AssetService` ([app/api/services/asset.service.md]).
- The core logic for playing an animation in the scene view: handled by `AnimatorPreview` and `AnimationSession` ([editor/animation/animation-session.service.md]).
- The definition of what constitutes an importable model file: checked using `IMPORTABLE_MODEL` ([editor/assets/explorer/model-import.service.md]).

## How it works
### Initializing and Loading Models
1. The component initializes by injecting services like `AssetService`, `EditorService`, and `EditorStateService`.
2. Upon setting the `behaviour` input (the `Animator`), `loadModels()` is called.
3. `loadModels()` retrieves the active project ID from `EditorStateService` ([editor/core/editor-state.service.md]).
4. It calls `AssetService.listAssets` ([app/api/services/asset.service.md]) and filters assets matching model or animation extensions.
5. The resulting model files are stored in `this.models`, and `this.refresh()` is called.

### Refreshing Clip Data
1. `refresh()` iterates over `animator.clipUris` to build the `rows` signal.
2. For each clip URI, it attempts to fetch the model via `Resources.for(this.editor.gl).getModel(part.modelUri)` to populate the `own` name field.
3. If successful, `this.rows` is updated, and `this.playing` is set based on `animator.currentClip?.name`.

### Adding Clips from a File Drop
1. `onDrop` receives a `DraggedAsset` and checks if it's a model or animation file using `IMPORTABLE_MODEL` or `ANIMATION`.
2. If valid, `addFile` is called with the asset's URI and name.
3. If the file name matches `ANIMATION`, the clip is added directly via `AnimatorClipList.add`.
4. If it's a model file, `Resources.for(this.editor.gl).getModel(file.uri)` is awaited.
5. If clips exist, new clip URIs and names are appended to `animator.clipUris` and `animator.clipNames`.
6. `this.apply()` is called to finalize the changes.

### Applying Changes
1. `apply()` calls `this.refresh()` to update the UI state.
2. It calls `animator.reloadClips()` to synchronize the engine state.
3. `AnimatorPreview.keepPlaying(this.animator)` is called to maintain playback state.
4. `EditorService.onSceneUpdated` is emitted to notify other parts of the editor.

## Changing it
### Modifying Clip Preview Behavior
1. Modify the logic inside `preview(index: number)` to change how `AnimatorPreview.play` is called or what happens when `AnimatorClipList.isFile(row.uri)` is true.
2. If changing the scene update mechanism, ensure `this.editor.onSceneUpdated.emit(this.editor.scene)` is called appropriately after the preview.

### Changing Model Loading Criteria
1. Adjust the regular expressions (`ANIMATION` or `IMPORTABLE_MODEL`) used in `loadModels()` or `onDrop` to include/exclude certain file types.
2. If changing how models are identified, ensure the filtering logic in `loadModels()` correctly interacts with `AssetService.listAssets` ([app/api/services/asset.service.md]).

## Contracts & pitfalls
- The `behaviour` input must be provided and must be an instance of `Animator` from `omega-game-engine`.
- The `refresh()` method relies on `Resources.for(this.editor.gl).getModel(part.modelUri)` succeeding; failure results in the clip name being empty (`own: ''`).
- Renaming clips relies on `ClipNames.unique` to prevent name collisions across all existing clips.
- The `source` method relies on `this.names` map being populated correctly during model loading to provide accurate source strings.

## Configuration
No configuration.
