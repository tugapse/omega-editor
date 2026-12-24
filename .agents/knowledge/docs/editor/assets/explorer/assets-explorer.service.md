# AssetsExplorerService (`src/editor/assets/explorer/assets-explorer.service.ts`)

This service manages the state, loading, navigation, and manipulation of all assets (files and folders) within a project context for the Asset Explorer panel.

## Look here to
- How to trigger a full refresh of the asset list and trash contents for the current project.
- Where to modify the logic for calculating the final list of displayed assets based on search or folder view.
- How to implement renaming logic for assets, including handling companion files.
- Where to set the current folder path or navigate up the directory tree.
- How to handle asset selection, including range selection using Shift key.
- Where to define the logic for creating new asset types like 'scene', 'prop', or 'script'.

## Not here
- The definition of specific asset types or their structures: see [app/api/models/omega-api.models.md].
- The API calls to fetch assets: handled by [app/api/services/asset.service.md].
- The UI components that render the explorer: these components consume the signals exposed here.
- The logic for script compilation itself: see [code-editor/script-build.service.md].

## How it works
### Initialization and State Synchronization
1. The service initializes by subscribing to `EditorStateService.activeProject()` via an `effect`, which calls `setProject(id)` when the active project changes.
2. A second `effect` persists the current `viewMode`, `sortKey`, and `sortDesc` to `localStorage` using the `PREFS_KEY`.

### Loading Assets
1. `setProject(id)` sets the `projectId` and resets all asset state (files, trash, etc.). If `id` is present, it fetches project details via `ProjectService` and calls `refresh()`.
2. `refresh()` sets `loading` to true. It concurrently calls `AssetService.listAssets(id)` and `AssetService.listTrash(id)`.
3. Upon success, it updates `files`, `explicitFolders`, and `trash` signals. It ensures the `currentFolder` remains valid or resets it, and filters the `selection` based on visible entries.
4. If an error occurs, `loadError` is set, and `loading` is set to false.

### Calculating Displayed Entries
1. `entries` computed property determines the raw list: it checks `showTrash` first. If true, it uses `trash()`; otherwise, it checks `searching()` to use `AssetTree.search()` with the `query()`, or defaults to `AssetTree.entriesIn()` using `currentFolder()`.
2. The raw list is filtered to exclude hidden companion files (`hiddenCompanions()`) and then sorted using `AssetTree.sort()` based on `sortKey()` and `sortDesc()`.
3. `selectedEntries` filters the final `entries()` list based on the keys present in the `selection()` set.

### Asset Creation Flow (e.g., `newScript`)
1. Determine the target `folder` based on `currentFolder()` or predefined paths (e.g., `SCRIPTS_DIR`).
2. Generate a unique name using `AssetPaths.free()`.
3. Create a `File` object containing template content (e.g., `ScriptTemplates.create('behaviour', ...)`).
4. Call `createFile()`, which uses `AssetService.uploadAsset()` to create the asset, sets the `renaming` state, and refreshes the view.
5. If successful, the asset's ID is added to `freshScripts` and `unbuiltScripts`.

### Asset Modification Flow (e.g., `rename`)
1. Validate the proposed `newBase` name against naming rules using `AssetPaths.nameError()`.
2. Check for name collisions within the current folder using `namesIn()`.
3. If renaming a folder, call `AssetService.moveFolder()`.
4. If renaming a file, call `AssetService.updateAsset()` for the primary asset. It then iterates over companions, calling `AssetService.updateAsset()` for each companion, ensuring `onConflict: 'rename'`.
5. If the asset is a code script and is in `freshScripts`, it updates the raw content via `AssetService.updateRawAssetContent()`.
6. `refresh()` is called to commit changes to the state.

## Changing it
### Modifying Asset Search Logic
1. Update the logic within the `entries` computed property, specifically where `AssetTree.search()` is called.
2. If the search criteria change, ensure the `query` signal is updated correctly before calling `refresh()` if necessary.

### Changing Asset Creation Templates
1. Modify the content generation within `newScript()` or `newShaderGraph()` by adjusting the arguments passed to `ScriptTemplates.create()` or `ShaderGraphDocumentFile.write()`.
2. If the new template requires specific project settings, ensure `ProjectSettingsService` is consulted correctly.

### Altering Rename/Move Conflict Resolution
1. Modify the logic inside `move()` to change how name clashes are handled (e.g., changing the default behavior from prompting to automatically renaming).
2. Adjust the `onConflict` parameter passed to `AssetService.updateAsset()` calls within `rename()` or `move()`.

### Changing Initial State on Project Load
1. Modify `setProject(id)` to change which initial state values are set (e.g., changing the default `currentFolder` or `viewMode` if the project metadata supports it).
2. Ensure that any new required state signals are initialized in the constructor or `setProject`.

## Contracts & pitfalls
- The `entries` computed property relies heavily on `AssetTree.folderPaths()` and `AssetTree.entriesIn()`; changes to these external utilities will affect filtering and sorting.
- `rename()` for files requires updating *all* companion assets via `AssetCompanions.of()`, so changes to companion logic must be mirrored here.
- `trashEntries()` relies on `AssetPaths.isGenerated()` to determine if an asset is locked and cannot be deleted.
- The `ask()` method wraps `ConfirmationService`, so any change to the confirmation dialog's behavior or API must be reflected here.
- `refresh()` is the primary mechanism for state synchronization; ensure all state changes that require persistence are followed by a call to `refresh()` or rely on the `effect` for persistence.

## Configuration
No configuration.
