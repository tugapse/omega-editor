# ProjectQualityService (`src/editor/quality/project-quality.service.ts`)

This service manages the quality profiles for an open project, handling reading from, modification of, and writing back to the project's quality configuration file.

## Look here to
- How do I trigger a reload of the project's quality profiles when the active project changes?
- Where is the logic to save the current quality profiles to the project file?
- How can I programmatically add or rename a quality profile?
- What is the mechanism for applying an engine preset to the currently selected profile?
- How is the initial state of the quality profiles set when a project is first loaded?

## Not here
- The definition of `QualityOverrides` or `QualityProfileSet`: these are types imported from `omega-game-engine`.
- The logic for listing assets or reading/uploading file content: handled by `AssetService` ([app/api/services/asset.service.md]).
- Determining which project is currently active: handled by `EditorStateService` ([editor/core/editor-state.service.md]).
- Displaying transient user notifications: handled by `ToastService` ([editor/shell/toast/toast.service.md]).

## How it works
### Initializing and Reloading Project State
1. The `constructor` sets up an `effect` that monitors `this.state.activeProject()`.
2. If the active project ID changes, `reload()` is called.
3. `reload()` first calls `flush()` to ensure any pending writes are complete.
4. It retrieves the `projectId` from `EditorStateService`.
5. If the project exists, it calls `this.assets.listAssets(projectId)` to find assets.
6. `QualityDocument.find(assets)` locates the relevant quality document.
7. If found, it reads the content using `this.assets.getTextAssetContent(projectId, file.id)` and parses it into a `QualityProfileSet`.
8. `this.show()` updates the service's internal state (`path` and `set`).
9. `this.ready.set(true)` signals that the service is ready to accept edits.
10. If an error occurs during reading, it logs the error and shows an empty state.

### Saving Changes (Flushing)
1. Changes are tracked internally via `this.set` and trigger `this.changed()`.
2. `this.changed()` sets a `setTimeout` to call `this.flush()` after `SAVE_DELAY` (500ms).
3. `flush()` clears any existing timer and immediately calls `this.write()`.
4. `write()` checks for `projectId` and `path`.
5. It generates the file content using `QualityDocument.write(this.set())`.
6. It chains onto `this.saving` to ensure sequential writes.
7. It creates a `File` object and uploads it via `this.assets.uploadAsset()`.
8. On failure, it logs the error and calls `this.toast.error()` using the translated string `tr('error.not_saved')`.

### Creating a New Project File
1. `create()` checks if `this.ready()` and `this.path()` are true.
2. If ready, it sets the state using `QualityDocument.defaults()` and updates the path.
3. It sets the initial chosen profile to the desktop profile.
4. It calls `this.changed()` to trigger the initial save.

## Changing it
### Modifying Profile Overrides
1. Call `change(overrides: QualityOverrides)` on the service instance.
2. This calls `QualityProfileEdits.change(this.set(), name, overrides)` to generate the new state.
3. The resulting state is applied via `this.edit(set)`, which triggers the save timer.

### Implementing a Custom Preset Application
1. Modify `applyPreset(q: RenderQuality)`.
2. Ensure that the logic correctly merges the preset values from `PreviewQuality.preset(q)` with any existing `treeDensity`, `particleDensity`, and `softParticles` from the selected profile's overrides.
3. The resulting merged overrides must be passed to `this.change()`.

## Contracts & pitfalls
- The service relies on `this.ready()` and `this.path()` being true before any edits (`edit()`) can be successfully applied or saved.
- Changes are asynchronous and batched by `SAVE_DELAY` (500ms); immediate persistence is not guaranteed unless `flush()` is called explicitly.
- The `selected` computed signal defaults to the first profile if `this.chosen()` is null, which might not be the desired behavior if the first profile is invalid.
- `reload()` handles project ID changes by resetting the state to `EMPTY` if the ID mismatch is detected mid-reload.

## Configuration
No configuration.
