# EngineQualityService (`src/editor/quality/engine-quality.service.ts`)

This service manages the state and actions for the Engine Quality window, coordinating between preview settings (in the editor's browser state) and persistent scene quality data.

## Look here to
- How do I change the logic for applying a quality preset to the preview settings?
- Where is the mechanism to restore a scene's quality to its initial loaded state?
- How can I modify the process that copies preview settings into the active scene?
- Where is the suggestion logic for quality based on the GL context?
- How is the initial state of a scene captured when it is loaded?

## Not here
- The definition of quality overrides or scene quality keys: see [editor/quality/quality-model.md](/editor/quality/quality-model.md).
- The implementation of how preview settings are cleaned: see [editor/quality/preview-quality.md](/editor/quality/preview-quality.md).
- The core logic for reading/writing quality to a scene instance: see [editor/quality/scene-quality-editor.ts](/editor/quality/scene-quality-editor.ts).
- The definition of the active scene: see [editor/core/editor.service.md](/editor/core/editor.service.md).

## How it works
### Initializing Snapshots on Scene Load
1. The service constructor subscribes to `editor.onSceneLoaded`.
2. Upon scene load, `snapshot(scene)` is called, which checks `this.snapshots` for an existing snapshot for the scene.
3. If found, `snap.extend()` is called; otherwise, a new `SceneQualitySnapshot(scene)` is created and stored in `this.snapshots`.

### Setting Preview Quality
1. To set a specific preview override, `setPreview(key, value)` is called.
2. A new object `next` is created by spreading the current `this.preview` and setting the new `key: value`.
3. `PreviewQuality.clean(next)` is used to sanitize the object.
4. `this.settings.settings.preview` is updated, followed by `this.settings.apply()` to propagate changes.

### Copying Preview to Scene
1. `copyPreviewToScene()` is called, first checking if `this.scene` exists.
2. `snapshot(scene)` is called to ensure a rollback point exists for the scene.
3. `SceneQualityEditor.copyPreview(scene, this.preview)` transfers the data.
4. `resetPreview()` is called to clear the preview settings.

### Resetting Scene Quality
1. `resetScene()` is called, retrieving the snapshot from `this.snapshots.get(scene)`.
2. If a snapshot exists, `snap?.restore()` is executed to revert the scene's quality.

## Changing it
### Modifying Preview Quality Reset Behavior
1. Modify `resetPreview()` to clear `this.settings.settings.preview` to a different default state, or skip the update entirely.
2. Ensure `this.settings.apply()` is called if the state is changed.

### Changing Scene Quality Persistence
1. Modify `setScene(key, value)` to interact with a different persistence layer instead of calling `SceneQualityEditor.write(scene, key, value)`.
2. Ensure `snapshot(scene)` is still called before writing to maintain rollback capability.

## Contracts & pitfalls
- The `WeakMap` `this.snapshots` relies on garbage collection of `Scene` objects to prevent memory leaks; scenes must be properly unloaded.
- `copyPreviewToScene()` relies on `SceneQualityEditor.copyPreview` correctly mapping `QualityOverrides` to `SceneQuality`.
- `resetScene()` assumes the snapshot created during `snapshot(scene)` is sufficient for a full rollback; if the snapshot logic changes, this method must be updated.

## Configuration
No configuration.
