# EngineQualityService (`src/editor/quality/engine-quality.service.ts`)

This service manages and synchronizes rendering quality settings between the editor's preview environment, the currently active scene, and predefined quality profiles.

## Look here to
- How to change the default quality mode from 'preview' to another state?
- Where to modify the logic for applying a quality preset to the preview settings?
- How to implement a rollback mechanism for scene quality changes?
- How to hook into scene loading to capture initial quality states?
- Where is the logic to suggest a quality preset based on GL capabilities?

## Not here
- The definition of `QualityOverrides` or `RenderQuality`: defined in [editor/quality/quality-model.md](/editor/quality/quality-model.md).
- The specific implementation of how preview settings are saved and applied: handled by [editor/core/editor.settings.ts](/editor/core/editor.settings.md).
- The mechanism for reading/writing quality values directly to a scene object: handled by [editor/quality/scene-quality-editor.ts](/editor/quality/scene-quality-editor.md).

## How it works
### Initializing Snapshots on Scene Load
1. The service constructor subscribes to `this.editor.onSceneLoaded`.
2. Upon receiving a `scene`, it calls `this.snapshot(scene)` to initialize or extend the quality snapshot for that scene.

### Setting Preview Quality
1. To set a specific override, `setPreview(key, value)` is called.
2. A new preview object is created by merging the existing preview with the new key/value.
3. `PreviewQuality.clean(next)` is called on the new object.
4. The settings are updated via `this.settings.settings.preview = ...` and `this.settings.apply()` is executed.

### Copying Preview to Scene
1. `copyPreviewToScene()` is called, which first calls `this.snapshot(scene)` to ensure a rollback point exists.
2. `SceneQualityEditor.copyPreview(scene, this.preview)` transfers the current preview settings into the scene data.
3. `this.resetPreview()` is called to clear the editor's preview settings.

### Setting Scene Quality
1. To set a scene value, `setScene(key, value)` is called.
2. `this.snapshot(scene)` is called to capture the state before modification.
3. `SceneQualityEditor.write(scene, key, value)` persists the change within the scene object.

### Resetting Scene Quality
1. `resetScene()` retrieves the snapshot for the active scene using `this.snapshots.get(scene)`.
2. If a snapshot exists, `snap?.restore()` is called to revert the scene's quality settings.

## Changing it
### Modifying how `copyPreviewToScene` behaves
1. Modify the logic inside `copyPreviewToScene()` to handle the case where `this.scene` is null differently (e.g., logging a warning instead of returning).
2. If the snapshotting logic needs to be bypassed, modify the call sequence to skip `this.snapshot(scene)` before calling `SceneQualityEditor.copyPreview`.

### Changing the default quality mode
1. Update the initial value in the `mode` signal declaration: `readonly mode = signal<QualityMode>('new_default_mode');`.
2. If the change requires persistence, ensure `EditorSettingsService` is updated to handle the new default state.

## Contracts & pitfalls
- `this.snapshots` relies on `WeakMap` behavior; scenes that are garbage collected will automatically remove their snapshot entry.
- `copyPreviewToScene` relies on `SceneQualityEditor.copyPreview` to correctly merge preview overrides into the scene's existing quality data.
- `setScene` requires that `this.scene` is not null; otherwise, the operation silently returns.
- `resetScene` relies on the `SceneQualitySnapshot` being correctly initialized upon scene load via the constructor subscription.

## Configuration
No configuration.
