# AssetsExplorerService (`src/editor/assets/explorer/assets-explorer.service.ts`)

This service manages the state, loading, navigation, and actions for the Asset Explorer panel, acting as the central data source for asset management within a project.

## Look here to
- How to trigger a full refresh of the asset list and trash contents for the current project.
- Where to modify the logic for filtering assets based on the `query` input.
- How to implement custom logic for asset renaming, including handling companion assets.
- Where to change the default behavior when creating new asset types like `newScene` or `newScript`.
- How to intercept or modify the asset selection logic based on Ctrl/Shift key combinations.
- How to manage the display state between the main asset view and the trash view (`showTrash`).

## Not here
- The definition of asset types or their specific file structures: these are defined in `src/code-editor/script-paths.ts` and related document files.
- The API calls to fetch assets: these are handled by `src/app/api/services/asset.service.ts`.
- The UI components that consume this state: these are external to this service.

## How it works
### Initializing State
1. The constructor runs, setting up reactive effects: one synchronizes `projectId` from `editor/core/editor-state.service.ts`, and another persists view preferences (`viewMode`, `sortKey`, `sortDesc`) to `localStorage` using `PREFS_KEY`.

### Loading Assets
1. `setProject(id)` is called to set the active project ID, resetting all state variables (`files`, `trash`, `currentFolder`, etc.).
2. `refresh()` is called, which sets `loading` to true.
3. `Promise.all` concurrently calls `api.listAssets(id)` and `api.listTrash(id)`.
4. Upon success, `files` and `trash` signals are updated with mapped `FileEntry` objects.
5. `loadError` is cleared, and `loading` is set to false.
6. If the current folder path is no longer valid based on the new asset list, `currentFolder` is reset.

### Navigation Flow
1. `navigate(folder)` updates `currentFolder` and recalculates the `expanded` set to ensure the new path and its parents are visible in the tree.
2. `up()` calls `navigate(AssetPaths.parent(from))` if not in trash or searching, and selects the parent folder.

### Asset Listing Flow
1. The `entries` computed property determines the source data: it checks `showTrash()`, then `searching()` (using `AssetTree.search`), otherwise it uses `AssetTree.entriesIn(currentFolder(), ...)`.
2. The resulting raw entries are filtered to exclude hidden companion files (`hiddenCompanions()`) and then sorted using `AssetTree.sort`.

### Renaming Flow
1. `rename(entry, newBase)` validates the proposed name against `AssetPaths.nameError` and checks for existing names in the current folder using `namesIn()`.
2. If the entry is a folder, `api.moveFolder` is called, and `currentFolder` is updated if the move is inside the current view.
3. If the entry is a file, `api.updateAsset` is called for the entry and all its companions; if it's a script, `api.updateRawAssetContent` is called to update the class name in the template.
4. `refresh()` is called to reflect the change.

## Changing it
### Modifying Asset Loading Behavior
1. Update the logic inside `refresh()` within `src/editor/assets/explorer/assets-explorer.service.ts` to change how `api.listAssets` or `api.listTrash` is called, or how the resulting `AssetResponse` is mapped to `FileEntry`.
2. If changing API interaction, ensure `src/app/api/services/asset.service.ts` supports the new endpoint or payload.

### Changing Default Asset Creation Templates
1. To change the content for a new script, modify the template creation logic in `newScript()` by adjusting the call to `ScriptTemplates.create('behaviour', ...)` in `src/code-editor/script-templates.ts`.
2. To change the default scene structure, modify the content passed to `DefaultScene.file()` in `newScene()` within `src/editor/scene/default-scene.ts`.

### Altering Selection Range Selection
1. Modify the `clickSelect` method in `src/editor/assets/explorer/assets-explorer.service.ts` to change the logic for calculating the range when `shift` is true, potentially altering how `this.entries()` is used.

## Contracts & pitfalls
- The `entries` computed property relies heavily on `AssetTree.folderPaths()` and `AssetTree.entriesIn()`; changes to these helper functions must be coordinated.
- Renaming files requires updating not only the asset itself but also all its companions via `AssetCompanions.of()`, which must be maintained.
- `refresh()` is the primary mechanism for state synchronization; any asynchronous operation that modifies the asset list must eventually call `refresh()` or `setProject()` to ensure consistency.
- The `usages` map is a local cache; if the underlying asset changes outside of this service's actions, the usage data might become stale.
- `rename()` logic assumes that if a script is renamed, its class name must also be updated via `ScriptTemplates.create()`.

## Configuration
No configuration.
