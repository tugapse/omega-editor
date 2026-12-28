# EngineQualityService (`src/editor/quality/engine-quality.service.ts`)

This service manages and synchronizes rendering quality settings between the editor's preview environment, the currently active scene, and saved project profiles.

## Look here to
- How do I change the logic for applying a quality preset to the preview settings?
- Where is the mechanism to restore a scene's quality to its original loaded state?
- How can I programmatically set a specific quality override in the editor's preview?
- What is the flow when copying preview settings into the active scene?
- Where is the suggested quality derived from the editor's hardware capabilities?

## Not here
- The structure of quality settings itself: defined in [editor/quality/quality-model.ts](/editor/quality/quality-model.md).
- The implementation details of how settings are persisted and applied globally: handled by [editor/core/editor.settings.ts](/editor/core/editor.settings.md).
- The specific logic for reading/writing quality data to a scene instance: found in [editor/quality/scene-quality-editor.ts](/editor/quality/scene-quality-editor.ts).

## How it works
### Initialization and Scene Tracking
1. The service subscribes to `editor.onSceneLoaded` from [editor/core/editor.service.ts](/editor/core/editor.service.md).
2. Upon scene load, `snapshot(scene)` is called to create or extend a `SceneQualitySnapshot` for that scene.

### Preview Quality Modification
1. To set a preview override, `setPreview(key, value)` is called, creating a new state based on `this.preview`, cleaning it via `PreviewQuality.clean`, and applying it using `this.settings.apply()` from [editor/core/editor.settings.ts](/editor/core/editor.settings.md).
2. `applyPreviewPreset(q)` creates a new preview state by merging the preset `q` with existing non-preset overrides (`treeDensity`, `particleDensity`, `softParticles`) and applies it.
3. `copyPreviewToScene()` first calls `snapshot(scene)` to ensure a rollback point, then calls `SceneQualityEditor.copyPreview(scene, this.preview)`, and finally calls `resetPreview()` to clear the editor's preview state.

### Scene Quality Modification
1. To read scene quality, `readScene()` checks if `this.scene` exists and calls `SceneQualityEditor.read(this.scene)`.
2. To set a scene value, `setScene(key, value)` first calls `snapshot(scene)` to record the current state, then calls `SceneQualityEditor.write(scene, key, value)`.
3. `resetScene()` retrieves the snapshot for the active scene and calls `snap?.restore()` on it.

## Changing it
### Modifying Preview Preset Logic
1. Update the logic within `applyPreviewPreset(q)` to incorporate new default values or override logic.
2. Ensure that any new overrides are correctly handled by `PreviewQuality.clean` in [editor/quality/preview-quality.ts](/editor/quality/preview-quality.md).
3. Verify that `this.settings.apply()` correctly propagates the change to the rendering pipeline.

### Implementing a New Scene Quality Key
1. Define the new key in [editor/quality/quality-model.ts](/editor/quality/quality-model.ts).
2. Update `SceneQualityEditor` methods (`read`, `write`, `applyPreset`) in [editor/quality/scene-quality-editor.ts](/editor/quality/scene-quality-editor.ts) to handle the new key.
3. Update the logic in `setScene` to accept and process the new `SceneQualityKey`.

## Contracts & pitfalls
- `this.snapshots` relies on `WeakMap` behavior; scenes that are destroyed or become inactive might leave stale entries if not properly managed by the editor lifecycle.
- `copyPreviewToScene()` requires the active scene to exist (`this.scene` must be non-null) to proceed; otherwise, it exits silently.
- `resetScene()` relies entirely on the snapshot being present; if `snapshot(scene)` was never called for the current scene, `resetScene()` will do nothing.
- The `preview` state is synchronized with the editor's settings via `this.settings.apply()`, meaning any manual modification to `this.settings.settings.preview` outside of this service's methods might lead to inconsistent state.

## Configuration
No configuration.
