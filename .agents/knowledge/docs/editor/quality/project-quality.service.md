# ProjectQualityService (`src/editor/quality/project-quality.service.ts`)

This service manages the quality profiles for an open project, handling the reading, modification, and delayed writing of project quality settings to a dedicated file.

## Look here to
- How do I force a reload of the project's quality profiles from the file system?
- Where is the logic for automatically saving changes after a pause?
- How can I programmatically add or rename a quality profile within the project?
- What triggers the service to detect a change in the active project?
- How is the initial state loaded when a project is first opened?

## Not here
- The definition of `QualityOverrides` or `QualityProfileSet`: these are types imported from `omega-game-engine`.
- The implementation details of reading/writing assets: handled by `AssetService` ([app/api/services/asset.service.md]).
- The logic for determining the currently active project: handled by `EditorStateService` ([editor/core/editor-state.service.md]).
- The translation keys used for error messages: handled by `i18n` ([i18n/i18n.md]).

## How it works
### Initializing and Reacting to Project Changes
1. The constructor sets up an `effect` that monitors `EditorStateService.activeProject()`.
2. If the active project ID changes, `reload()` is called to fetch the new project's quality data.

### Loading Project Quality Data (`reload`)
1. `flush()` is called to ensure any pending writes are completed before reading.
2. The service retrieves the `projectId` from `EditorStateService`.
3. It calls `AssetService.listAssets(projectId)` to find assets related to the project.
4. `QualityDocument.find(assets)` attempts to locate the quality file.
5. If found, `AssetService.getTextAssetContent(projectId, file.id)` reads the content, which is then parsed into a `QualityProfileSet` using `QualityDocument.read()`.
6. The service updates its internal state (`path` and `set`) and sets `ready` to true.
7. If an error occurs during reading, the service logs the error and resets the state to `EMPTY`.

### Saving Changes (`flush` and `write`)
1. Any call to `flush()` clears any existing save timer and immediately calls `write()`.
2. `write()` checks if `projectId` and `path` are set.
3. It serializes the current state using `QualityDocument.write(this.set())`.
4. It chains onto the existing `saving` promise to ensure sequential writes.
5. It creates a `File` object and uses `AssetService.uploadAsset()` to save the content to the project's asset storage.
6. If the upload fails, the `ToastService` displays an error message.

## Changing it
### Modifying the Save Delay
1. Change the `SAVE_DELAY` constant at the top of the file.
2. This affects how long the service waits after the last modification before calling `flush()`.

### Changing the Initial State on Load
1. Modify the logic inside `reload()` where `QualityDocument.find(assets)` is called.
2. If you need to change the fallback when no file is found, adjust the assignment to `EMPTY`.

### Implementing a Custom Profile Creation Flow
1. Call `create()` when the project is ready and has no quality file.
2. This calls `QualityDocument.defaults()` to get the initial structure.
3. Ensure `QualityDocument.defaults()` returns the desired initial structure for the new file.

## Contracts & pitfalls
- The service relies on `this.ready()` and `this.path()` being true before any modifications (`edit` method) are accepted.
- Changes are persisted asynchronously via a debounced timer (`SAVE_DELAY` = 500ms); immediate persistence requires calling `flush()`.
- The `selected` computed signal defaults to the first profile if `chosen` is null, or null if no profiles exist.
- The `applyPreset` method explicitly preserves the `treeDensity` from the selected profile when applying an engine preset.

## Configuration
No configuration.
