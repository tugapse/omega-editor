# AssetsExplorerComponent (`src/editor/assets/explorer/assets-explorer.component.ts`)

This component manages the entire Asset Explorer interface, handling file browsing, selection, context menus, drag-and-drop operations, and asset lifecycle actions like importing and creating new assets.

## Look here to
- How to change the default actions available when clicking the explorer background.
- Where to implement logic for importing models into prefabs from the explorer.
- How to handle asset placement into the scene from the explorer context menu.
- Where to hook into asset creation workflows (e.g., new folder, new script).
- How to modify the behavior when an asset is opened (e.g., opening a shader graph vs. a script).
- How to control the transition between the docked footer view and a floating window.

## Not here
- The specific logic for reading dropped files is in `src/editor/assets/explorer/dropped-files-reader.ts`.
- The core asset management and state tracking are handled by `app/api/services/asset.service.ts`.
- The UI components like the grid or tree views are defined in `./components/asset-grid/asset-grid.ts` and `./components/asset-tree/asset-tree.ts`.
- Script settings persistence is managed by `src/editor/script-settings.service.ts`.

## How it works
### Initialization and State Observation
1. The component initializes by setting up reactive effects that monitor the `AssetsExplorerService` state.
2. An effect watches `svc.uploadAsked()`: if true, it calls `openUpload()` after resetting the flag.
3. A second effect watches `selectedFile()`: if a file is selected and not deleted, it calls `svc.loadUsages(file)` to populate usage data.
4. A third effect watches `svc.projectId()`: if the project ID changes, it calls `thumbs.clear()` to invalidate old thumbnails.

### Asset Opening Flow
1. A user interacts with an asset entry, triggering `onItemClick` or `open(entry)`.
2. If the entry is a folder, `svc.navigate(entry.path)` is called.
3. If the entry is a file, a switch statement determines the action based on `AssetKinds.ofType(entry.type).open`:
    - For 'scene' or 'prefab', `svc.openScene(entry)` is called.
    - For 'code', `svc.openScriptWindow(entry)` is called.
    - For 'shadergraph', `openShaderGraph({ id: entry.id, path: entry.path })` is called, which opens `ShaderGraphWindow`.
    - For 'shadernode', `openShaderNode({ id: entry.id, path: entry.path })` is called, which checks if the node has a graph and opens `ShaderGraphWindow` or `UserNodeWindow`.
    - If no specific handler matches and `AssetPlacementService.isPlaceable(entry)` is true, `placeInScene(entry)` is called.
    - Otherwise, `svc.download(entry)` is called.

### Context Menu Flow
1. Clicking an item triggers `openItemMenu`, which gathers targets and calls `showMenu`.
2. Clicking the background triggers `openBackgroundMenu`, which gathers background actions and calls `showMenu`.
3. `showMenu` sets the component's `menu` signal with coordinates, actions, and targets.
4. Selecting an action calls `onMenuPick(id)`, which executes the corresponding logic (e.g., `open`, `place`, `newFolder`).

### Drag and Drop Flow
1. Dragging starts by calling `onItemDragStart`, which sets up `AssetDrag` data.
2. Dropping onto a folder calls `onDropOnFolder`:
    - If the dragged item is an entity, `createPrefabFromEntity` is called.
    - If the dragged items are files, `openUpload` is called.
    - If the dragged items are entries, `svc.move(entries, folder)` is called.
3. Dropping onto the root area calls `onRootDrop`, which handles entity placement or file uploads.

## Changing it
### Changing the default context menu options
1. Modify the `backgroundActions()` method to add or remove items from the list returned by `tr('menu.new_folder')`, etc.
2. If a new action is needed, implement the corresponding logic in `onMenuPick(id)` and ensure the necessary state/services are available.

### Modifying asset opening behavior for a specific type
1. Locate the `switch (AssetKinds.ofType(entry.type).open)` block within `open(entry)`.
2. Change the case for the target asset type (e.g., 'animation') to call a different service method or window opener.
3. If a new type needs handling, add a new case and ensure the corresponding logic is implemented in `onMenuPick` if it's context-menu driven.

### Implementing custom logic for model import
1. Implement the desired logic within `importModels(models: FileEntry[])` or `reimport({ report, settings })`.
2. If the logic requires UI feedback, update the state signals like `importReports` or `importBusy`.
3. Ensure `svc.refresh()` is called after successful operations to update the view.

## Contracts & pitfalls
- The component relies heavily on the `AssetsExplorerService` (`svc`) to maintain the single source of truth for the project state (selection, navigation, trash status).
- Context menu actions are highly dependent on the `AssetEntry` properties (e.g., `entry.kind`, `entry.type`, `entry.missing`) to determine available options.
- `open(entry)` assumes that if `AssetPlacementService.isPlaceable(entry)` is true, placement should be attempted before downloading.
- `openShaderNode` requires a valid `project` ID from `svc.projectId()` to function correctly.
- The `onDropOnFolder` logic assumes that if `AssetDrag.entityId(event)` is present, the drop is intended for prefab creation.

## Configuration
No configuration.
