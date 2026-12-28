# AssetsExplorerService (`src/editor/assets/explorer/assets-explorer.service.ts`)

This service manages the state, loading, navigation, and actions for the Asset Explorer panel, providing a unified interface for viewing project assets, trash, and performing operations like renaming or moving.

## Look here to
- How to trigger a full refresh of the asset list and trash contents after an operation.
- Where to modify the logic for filtering assets based on the `query` string.
- How to implement custom logic when an asset rename conflicts with an existing name.
- Where to hook into the lifecycle when a project ID changes to load new assets.
- How to change the default sorting criteria or view mode for the explorer.
- How to handle the logic for assets being used by other files (`loadUsages`).

## Not here
- The definition of asset types or their specific file structures: See `editor/assets/explorer/asset-paths.md` for `AssetEntry` and `FileEntry`.
- The API calls to fetch assets: Handled by `app/api/services/asset.service.md` (`AssetService`).
- The UI components that render the explorer: These consume the signals from this service.
- The logic for creating specific asset types (e.g., ShaderGraph): See `editor/shader-graph/document/shader-graph-document-file.md` for document creation logic.

## How it works
### Initializing State
1. The constructor runs, setting up Angular `effect`s: one to synchronize `projectId` from `editor/core/editor-state.service.ts` and another to persist view preferences (`viewMode`, `sortKey`, `sortDesc`) to `localStorage` using `PREFS_KEY`.

### Loading Assets
1. `setProject(id)` is called when the project ID changes. It resets all explorer state signals and calls `refresh()`.
2. `refresh()` sets `loading` to true. It concurrently calls `this.api.listAssets(id)` and `this.api.listTrash(id)`.
3. Upon success, it updates `files`, `explicitFolders`, and `trash` signals. It attempts to preserve the `currentFolder` if it remains valid.
4. If an error occurs, `loadError` is set via `ErrorText.of(err, tr('error.load_failed'))`.
5. `loading` is set to false in the `finally` block.

### Displaying Entries
1. The `entries` computed property determines the source data: if `showTrash` is true, it uses `trash()`; if `searching` is true, it calls `AssetTree.search(this.query(), this.files(), this.folderPaths())`; otherwise, it uses `AssetTree.entriesIn(this.currentFolder(), this.files(), this.folderPaths())`.
2. The resulting raw entries are filtered to exclude hidden companions (unless in trash view) and then sorted using `AssetTree.sort(..., this.sortKey(), this.sortDesc())`.

### Renaming an Asset
1. `rename(entry, newBase)` validates the proposed name using `AssetPaths.nameError()`.
2. If the asset is a folder, it calls `this.api.moveFolder()` and updates `currentFolder` if necessary, then calls `refresh()`.
3. If the asset is a file, it updates the asset's virtual path via `this.api.updateAsset()`. It then iterates over companions, updating their paths, and handles script template updates if the asset is a code file (`this.freshScripts.delete(entry.id)`).
4. `refresh()` is called to persist changes.

### Moving Assets
1. `move(entries, folder)` filters out locked assets. It checks for name clashes in the target `folder` using `this.namesIn(folder)`.
2. If clashes exist, it prompts the user via `this.ask()` to decide whether to keep both.
3. It iterates through movable entries, calling `this.api.moveFolder()` or `this.api.updateAsset()`, respecting the conflict resolution chosen.
4. `refresh()` is called upon completion.

## Changing it
### Changing Asset Loading Behavior
1. Modify `refresh()` to alter how `listAssets` or `listTrash` are called, or to change the logic inside the `try` block to handle different API responses.
2. If you need to change the initial state upon project load, modify `setProject(id)`.

### Altering Asset Display Logic
1. Modify the `entries` computed property to change the source data (e.g., prioritizing a different list over `trash()` or `files()`).
2. Adjust the filtering logic within `entries` by modifying how `hidden` companions are calculated or used.

### Modifying Asset Creation Defaults
1. To change the default content for a new script, modify `ScriptTemplates.create('behaviour', ...)` within `newScript()`.
2. To change the default content for a new scene, modify the content passed to `DefaultScene.file()` within `newScene()`.

## Contracts & pitfalls
- The `entries` computed property relies on `AssetTree.folderPaths()` and `AssetTree.build()` being correct representations of the file system state derived from `files()` and `explicitFolders()`.
- Renaming files requires updating all associated companions via `AssetCompanions.of()`, which must be correctly implemented in `AssetCompanions`.
- When renaming a script file, the service relies on `this.freshScripts` and `this.unbuiltScripts` sets to correctly trigger `buildScripts()` after the rename completes.
- The `ask()` method wraps `ConfirmationService.confirm()` and must be awaited to ensure the operation waits for user input.
- `loadUsages` caches results in `this.usages()`; subsequent calls for the same file ID will use the cache unless the project context changes.

## Configuration
No configuration.
