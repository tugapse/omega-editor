# EngineQualityService (`src/editor/services/engine-quality.service.ts`)

This service manages the synchronization and state tracking between the editor's local preview settings and the persistent quality settings stored within a loaded scene.

## Look here to
- How to apply a predefined quality preset to the current scene.
- Where to find the current preview settings being used by the editor.
- How to revert the scene quality to its state when it was first loaded.
- How to capture the current state of a scene for later restoration.
- How to transfer the current editor preview settings into the scene's persistent data.

## Not here
- The definition of `QualityOverrides` or `RenderPipelineSettings` (see [editor/quality/quality-model.md](/editor/quality/quality-model.md)).
- The core logic for applying settings to the engine (handled by `EditorService`).
- The mechanism for persisting editor settings (handled by `EditorSettingsService`).

## How it works
### Initialization and Scene Tracking
1. The service subscribes to `this.editor.onSceneLoaded` via the constructor.
2. Upon scene load, `this.snapshot(scene)` is called, which either creates a new `SceneQualitySnapshot` for the scene or extends an existing one using `extendSnapshot`.

### Applying Preview Settings
1. To set a specific preview key/value, `setPreview` updates `this.settings.settings.preview` after cleaning the object and calls `this.settings.apply()`.
2. To apply a preset, `applyPreviewPreset` merges the preset from `previewPreset(q)` with the existing `treeDensity` and updates settings via `this.settings.apply()`.
3. To clear all preview settings, `resetPreview` sets `this.settings.settings.preview` to `{}` and calls `this.settings.apply()`.

### Transferring Preview to Scene
1. `copyPreviewToScene` checks for a scene.
2. It calls `this.snapshot(scene)` to record the state *before* the change.
3. It calls `copyPreviewToScene(scene, this.preview)` to apply the current preview to the scene.
4. It calls `this.resetPreview()` to clear the editor preview state afterward.

### Reading/Writing Scene Quality
1. `readScene` retrieves the quality state from the current scene using `readSceneQuality(this.scene)`.
2. `setScene` first calls `this.snapshot(scene)` to record the state, then calls `writeSceneQuality(scene, key, value)` to modify the scene.
3. `applyScenePreset` first calls `this.snapshot(scene)` to record the state, then calls `applyScenePreset(scene, q)` to modify the scene.
4. `resetScene` retrieves the snapshot for the scene and calls `restoreSceneQuality(scene, snap)` to revert the scene.

## Changing it
### Modifying how preview settings are saved
1. Update the logic within `setPreview` to interact with a different settings object instead of `this.settings.settings.preview`.
2. Ensure `this.settings.apply()` is called after the change to propagate the update.

### Changing the scene snapshotting mechanism
1. Modify the `snapshot` method to use a different snapshotting function or storage mechanism instead of `snapshotSceneQuality` or `extendSnapshot`.
2. If changing storage, ensure `this.snapshots` (the `WeakMap`) is updated to reflect the new storage type.

## Contracts & pitfalls
- The service relies on `EditorService` providing a valid `Scene` object via `this.editor.scene` before any scene-specific operations (`readScene`, `setScene`, etc.) can proceed.
- `copyPreviewToScene` explicitly calls `this.snapshot(scene)` *before* applying the preview, meaning the state recorded is the state *before* the preview is applied.
- `resetScene` relies on the existence of a snapshot in `this.snapshots` for the current scene.
- `applyPreviewPreset` explicitly ignores `treeDensity` when merging presets, retaining the existing value.

## Configuration
No configuration.
