# AssetsExplorerComponent (`src/editor/assets/explorer/assets-explorer.component.ts`)

This component manages the entire Asset Explorer UI, handling file browsing, selection, context menus, drag-and-drop operations, and asset lifecycle actions like importing and previewing.

## Look here to
- How to change the logic for opening an asset entry (e.g., changing what happens when 'scene' or 'code' is opened).
- Where to modify the available actions in the context menu for selected assets or the background.
- How to implement custom logic when an asset is dropped onto a folder or the root area.
- Where to hook into the asset import process for models without prefabs.
- How to control the visual state when the explorer is docked versus floating.

## Not here
- The core logic for asset manipulation (e.g., moving, renaming, deleting) is managed by the `AssetsExplorerService` ([assets-explorer.service.md](/src/editor/assets/explorer/assets-explorer.service.md)).
- The definition of asset types and kinds is in `AssetKinds` ([asset-kinds.md](/src/editor/assets/explorer/asset-kinds.md)).
- The specific UI components like `AssetGridComponent` or `AssetTreeComponent` are defined elsewhere.

## How it works
### Initial Setup and Reactive Effects
1. The component initializes by setting up reactive effects: one monitors `svc.uploadAsked()` to trigger `openUpload()` if an upload is requested, and another monitors `selectedFile` to call `svc.loadUsages(file)` for the details bar.
2. A third effect tracks `svc.projectId()` to clear old thumbnails in `AssetThumbnailService` when the project changes.

### Handling Item Clicks
1. `onItemClick` calls `svc.clickSelect()` to update selection state and, if the entry is a file, sets the selected asset in `editorState.setSelectedAsset()`.
2. `open(entry)` is the primary action handler: it checks for trash status, navigates if it's a folder, and uses a `switch` statement on `AssetKinds.ofType(entry.type).open` to dispatch to specific handlers like `svc.openScene(entry)` or `showPreview(entry)`.
3. If no specific handler matches, it checks `AssetPlacementService.isPlaceable(entry)` and calls `placeInScene(entry)`, otherwise, it calls `svc.download(entry)`.

### Model Import Flow
1. `importModels(models)` sets `importReports` and `importBusy` states, then calls `imports.importModels(models)` to get reports.
2. Upon success, it sets the reports and calls `svc.refresh()`.
3. `reimport` updates the report state by calling `imports.importModel()` with provided settings and then calls `svc.refresh()`.

### Context Menu Display
1. `openItemMenu` calls `svc.select()` and then `showMenu()` using actions derived from `itemActions(targets)`.
2. `openBackgroundMenu` calls `showMenu()` using actions derived from `backgroundActions()`.
3. `onMenuPick(id)` executes the chosen action by calling the appropriate service method (e.g., `svc.trashEntries(state.targets)` or `svc.newFolder()`).

### Drag and Drop Flow
1. `onItemDragStart` sets up the drag data using `AssetDrag.set()`.
2. `onDropOnFolder` checks if the drop contains an entity ID; if so, it calls `createPrefabFromEntity(entityId, folder)`. Otherwise, it checks for files to trigger `openUpload()`, or moves entries using `svc.move()`.
3. `onRootDrop` handles drops onto the explorer root, prioritizing entity creation or file upload.

## Changing it
### Modifying Asset Opening Behavior
1. Update the `switch` statement inside `open(entry)` to change the outcome for specific `AssetKinds`.
2. If a new asset kind needs handling, add a new case to the switch and implement the corresponding logic, potentially calling `svc.openNewAsset(entry)`.

### Changing Context Menu Actions
1. Modify `itemActions(targets)` to add or remove menu items based on asset properties (e.g., adding a new action only if `file.type === 'new_type'`).
2. Update `backgroundActions()` to change the default actions available when clicking the explorer background.

### Implementing a New Drop Target Action
1. Implement a new handler function (e.g., `handleNewDropAction`).
2. Call this new handler from `onDropOnFolder` or `onRootDrop` when the relevant condition is met.
3. Ensure the necessary service calls are available or inject them if required.

## Contracts & pitfalls
- The component relies heavily on `AssetsExplorerService` (`svc`) to maintain the single source of truth for selection, navigation, and state changes.
- `open(entry)` assumes that if an entry is placeable, it should be placed in the scene; this logic is governed by `AssetPlacementService.isPlaceable(entry)`.
- `onItemClick` assumes that if an entry is a file, it should be registered in `editorState.setSelectedAsset()`.
- When importing models, `importModels` relies on `ModelImportService.isImportable(f.name)` to determine which files to process.
- The `createPrefabFromEntity` method requires a valid `projectId` from `svc.projectId()` to upload the resulting prefab asset.

## Configuration
No configuration.
