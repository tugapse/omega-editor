# AssetsExplorerService (`src/editor/assets/explorer/assets-explorer.service.ts`)

This service manages the state, data fetching, and user interactions for the Asset Explorer panel, providing a unified view of project assets, folders, and trash.

## Look here to
- How to trigger a full refresh of the asset explorer data from the backend?
- Where is the logic to handle selection range selection using Shift and Ctrl keys?
- How do I change the default view mode or sorting criteria for the Asset Explorer?
- What is the flow for creating a new folder or a new script file?
- How are asset usages tracked and loaded for dependency checks?
- Where is the logic for renaming an asset, including folder vs. file handling?

## Not here
- The specific API calls for listing assets are defined in [app/api/services/asset.service.ts](/app/api/services/asset.service.md).
- The structure of the asset tree is built using logic in [./asset-tree.ts](/src/editor/assets/explorer/asset-tree.ts).
- The UI components that render the explorer use the state exposed here.
- Project metadata retrieval is handled by [app/api/services/project.service.ts](/app/api/services/project.service.md).

## How it works
### Initialization and State Sync
1. The `constructor` runs, setting up effects: one synchronizes `projectId` from [editor/core/editor-state.service.ts](/editor/core/editor-state.service.md), and another persists `viewMode`, `sortKey`, and `sortDesc` to `localStorage` using `PREFS_KEY`.
2. `setProject(id)` is called when the project ID changes, resetting all asset state (`files`, `trash`, `currentFolder`, etc.) and then calls `refresh()`.
3. `refresh()` fetches assets and trash lists concurrently via `api.listAssets(id)` and `api.listTrash(id)`, updates `files` and `trash` signals, and updates `currentFolder` if it's no longer valid in the new project structure.

### Asset Display Calculation
1. The `entries` computed property determines the final list displayed: it checks `showTrash()`. If true, it uses `trash()`; otherwise, it checks `searching()` and uses `AssetTree.search()`, falling back to `AssetTree.entriesIn()` based on `currentFolder()`.
2. The resulting raw list is passed to `AssetTree.sort()` using `sortKey()` and `sortDesc()`.
3. `selectedEntries` filters the final `entries` list based on the keys present in the `selection` signal.

### Asset Modification Flow (Rename)
1. `rename(entry, newBase)` validates the proposed name using `AssetPaths.nameError()` and checks for existing names in the target folder using `namesIn()`.
2. If renaming a folder, it calls `api.moveFolder()` and updates `currentFolder` if the move is inside the current view.
3. If renaming a file, it calls `api.updateAsset()`. If the file is a script and was marked as fresh, it updates the content using `api.updateRawAssetContent()` with a template derived from `ScriptTemplates.create()`.
4. Both paths conclude by calling `refresh()`.

### Asset Modification Flow (Move)
1. `move(entries, folder)` filters out locked assets.
2. It checks for name clashes in the target folder using `namesIn()`. If clashes exist, it prompts the user via `ask()` to decide whether to keep both.
3. It iterates over movable entries, calling `api.moveFolder()` or `api.updateAsset()` (with `onConflict` set based on user choice).
4. Finally, it calls `refresh()`.

### Script Compilation Flow
1. `buildScripts()` is triggered, typically after a rename or restore operation.
2. It calls `scriptBuild.build(id)` to compile all project scripts.
3. If compilation succeeds, it calls `refresh()` and notifies success; otherwise, it notifies the specific compilation error.

## Changing it
### Changing Asset Loading Logic
1. Modify `refresh()` to change which API endpoints are called (e.g., adding a call to fetch usage data alongside assets).
2. Update the `Promise.all` structure in `refresh()` to handle the new API response structure.
3. Ensure `this.files.set()` and `this.trash.set()` are updated with the new data.

### Modifying Selection Behavior
1. Adjust `clickSelect(entry, ctrl, shift)` to change how range selection is calculated (e.g., changing the index calculation logic).
2. If selection logic needs to interact with other services, inject the required service into the constructor.

### Implementing a New Asset Type
1. Define the new asset type and its associated logic (e.g., in `AssetKinds`).
2. Update `newScript()` or `newProp()` to handle the creation flow for this new type, including determining the correct default folder.
3. Implement necessary API calls in `api.uploadAsset` or create new ones if required.

## Contracts & pitfalls
- The `entries` computed property relies heavily on `AssetTree.folderPaths()` and `AssetTree.entriesIn()`; changes to these dependencies will break the displayed list.
- `refresh()` relies on `this.projectId()` being stable during the asynchronous fetch; subsequent checks (`if (id !== this.projectId()) return;`) prevent stale data from overwriting current state.
- Script compilation (`buildScripts()`) is automatically triggered after certain state changes (like `namingEnded`), meaning any change to asset creation/renaming must account for this side effect.
- `rename()` for files triggers a content update if the asset is in `freshScripts`, which requires the asset to be of type 'code' and must be handled carefully if the content template changes.

## Configuration
No configuration.
