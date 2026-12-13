# AssetsExplorerService (`src/editor/components/asset-explorer/assets-explorer.service.ts`)

This service manages the state, data loading, and user interactions for the Asset Explorer panel, providing a unified view of project assets, folders, and trash across different UI contexts.

## Look here to
- How to trigger a full reload of all assets and trash for the current project?
- Where to modify the logic for selecting asset ranges using Shift+Click?
- How to change the default sorting criteria or view mode (grid/list) persistence?
- What is the flow for renaming an asset or folder, including validation checks?
- How to implement custom logic when moving assets that clash with existing names?
- Where is the logic to check if an asset is generated and thus locked from modification?

## Not here
- The specific API calls to fetch assets or trash are handled by [AssetService](/app/api/services/asset.service.md).
- The definition of asset models like `AssetResponse` is in [app/api/models/omega-api.models.md](/app/api/models/omega-api.models.md).
- The UI components that render the state use the signals exposed here.

## How it works
### Initializing State
1. The `constructor` runs, setting up reactive effects.
2. An effect monitors `EditorStateService.activeProject()` and calls `setProject(id)` if the active project ID changes.
3. Another effect monitors view/sort preferences and persists them to `localStorage` under `omega.assetExplorer`.

### Loading Assets
1. `setProject(id)` is called when a project ID is available. It resets all explorer state (files, trash, selection, etc.).
2. `refresh()` is called, setting `loading` to true.
3. `Promise.all` concurrently calls `this.api.listAssets(id)` and `this.api.listTrash(id)`.
4. Upon success, `files` and `trash` signals are updated with mapped `FileEntry` objects.
5. The current folder is validated against `folderPaths()`; if it no longer exists, `currentFolder` is cleared.
6. `loading` is set to false.

### Navigation Flow
1. `navigate(folder)` sets `currentFolder` and clears selection. It updates `expanded` by adding all parent paths up to the root.
2. `up()` calls `navigate(parentPath(from))` if not in trash view or search mode, and selects the parent folder.
3. `toggleExpanded(path)` adds or removes a path from the `expanded` set.

### Asset Modification Flow (Rename)
1. `rename(entry, newBase)` is called.
2. It calculates `newName` using `renamedName`.
3. It validates the name using `nameError` and checks for existing names in the parent folder using `namesIn()`.
4. If the entry is a folder, `api.moveFolder` is called, and `currentFolder` is updated if the move is inside the current view.
5. If the entry is a file, `api.updateAsset` is called. If the file is a fresh script, `api.updateRawAssetContent` is called to update the template.
6. `refresh()` is called to persist changes.

### Asset Modification Flow (Move)
1. `move(entries, folder)` filters entries to find `movable` items (not locked, not already in target folder).
2. It checks for name clashes in the target `folder` using `namesIn()`.
3. If clashes exist, it prompts the user via `ask()` to decide whether to keep both (rename on conflict) or fail.
4. For each movable entry, it calls `api.moveFolder` or `api.updateAsset` (with `onConflict` set based on user choice).
5. `refresh()` is called.

### Asset Modification Flow (Trash)
1. `trashEntries(entries)` filters out locked assets.
2. It iterates over files to call `loadUsages(f)` for each, collecting usage warnings.
3. It prompts the user via `ask()` with usage warnings and folder content info.
4. If confirmed, it iterates, calling `api.deleteFolder` or `api.deleteAsset`.
5. `refresh()` is called.

## Changing it
### Changing the default asset listing behavior
1. Modify the logic within the `entries` computed property to change the default view (e.g., always show search results first).
2. Update the `readPrefs()` function if the new default requires a new preference key.
3. Update the `constructor` effect to read the new preference key if necessary.

### Altering the script template upon renaming
1. Modify the logic inside `rename()` for file assets: specifically, the block checking `this.freshScripts.delete(entry.id)`.
2. If the script type changes, you may need to adjust how `scriptTemplate` is called or what it returns.
3. Ensure `code-editor/script-templates.ts` is updated if the template structure itself needs modification.

### Changing how asset usage is loaded
1. Modify `loadUsages(file)` to change the API call or how the result is processed.
2. If the API response structure changes, update the mapping inside `loadUsages` and the usage storage in `this.usages`.
3. If the usage data is critical for the trash prompt, ensure the logic in `trashEntries` correctly handles the returned data.

## Contracts & pitfalls
- **State Consistency:** The `entries` computed property relies on `files()`, `explicitFolders()`, and `currentFolder()` being correct. Any manual modification outside of `refresh()` risks stale data.
- **Asset Locking:** Assets marked as generated (`isGenerated(entry.path)`) cannot be renamed, moved, or deleted; this is enforced by `isLocked()`.
- **Renaming Collisions:** Renaming logic checks for case-insensitive name collisions within the parent folder. If a clash occurs, the user is prompted via `ask()`.
- **Script Updates:** When renaming a file asset that is a script, the service assumes the content must be replaced with a new template based on the new base name, which is critical for code editor synchronization.
- **Project Dependency:** All operations require a valid `projectId` to be set via `setProject()`.

## Configuration
No configuration.
