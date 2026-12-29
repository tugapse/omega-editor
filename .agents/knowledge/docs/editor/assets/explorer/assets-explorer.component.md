# AssetsExplorerComponent (`src/editor/assets/explorer/assets-explorer.component.ts`)

This component manages the Asset Explorer UI, providing navigation, asset viewing (tree/grid), context menus, and handling interactions like drag-and-drop and asset importing.

## Look here to
- Determine if this component is the correct place to handle asset browsing logic.
- Understand the workflow for opening different asset types (e.g., scene, shadergraph, prefab).
- Find where the logic for importing models into prefabs resides.
- See how asset selection and summary information are calculated for the details bar.
- Implement changes to context menu actions (e.g., adding a new menu item).
- Modify how assets are created via the context menu or toolbar.

## Not here
- The core logic for asset data manipulation and state management is in `AssetsExplorerService` ([src/editor/assets/explorer/assets-explorer.service.md]).
- The UI components for displaying assets are in `AssetTreeComponent` and `AssetGridComponent` ([src/editor/assets/explorer/components/asset-tree/asset-tree.md], [src/editor/assets/explorer/components/asset-grid/asset-grid.md]).
- The actual file/asset operations (like downloading or moving) are delegated to `AssetService` ([app/api/services/asset.service.md]).

## How it works
### Asset Interaction Flow (Click/Double-Click)
1. User clicks/double-clicks an `AssetEntry`.
2. `onItemClick` selects the entry and, if it's a file, sets the asset in `EditorStateService`.
3. `open(entry)` is called:
    - If the entry is a folder, `AssetsExplorerService.navigate(entry.path)` is called.
    - If the entry is a file, a `switch` statement routes the action based on `AssetKinds.ofType(entry.type).open`:
        - For 'scene', 'prefab', it calls `AssetsExplorerService.openScene(entry)`.
        - For 'code', it calls `AssetsExplorerService.openScriptWindow(entry)`.
        - For 'shadergraph', it calls `openShaderGraph({ id: entry.id, path: entry.path })`.
        - For 'shadernode', it calls `openShaderNode({ id: entry.id, path: entry.path })`, which may open `ShaderGraphWindow` or `UserNodeWindow`.
        - For 'prop', it calls `AssetsExplorerService.openProp(entry)`.
        - If no specific handler matches, it checks `AssetPlacementService.isPlaceable(entry)` and calls `placeInScene(entry)` or defaults to `AssetsExplorerService.download(entry)`.

### Model Import Flow
1. User triggers import (e.g., via context menu 'importModel').
2. `importModels(models)` is called, setting `importBusy` and initializing `importReports`.
3. `ModelImportService.importModels(models)` is awaited.
4. Upon success, `importReports` is updated, and `AssetsExplorerService.refresh()` is called.
5. If a single model is imported, `reimport` can be called to re-run the import with specific settings.

### Drag and Drop Flow
1. **Dropping Files:** `onDropOnFolder` or `onRootDrop` is triggered.
    - If files are dropped, `DroppedFilesReader.read(event.dataTransfer)` reads them.
    - `openUpload` is called, which subscribes to the upload dialog.
    - If the upload summary contains importable models, `importModels` is called.
2. **Dropping Entities:** If an entity ID is present in the drag event, `createPrefabFromEntity(entityId, folder)` is called, which uses `AnimationPreviewService.atRest` to generate the prefab data and uploads it via `AssetService`.

## Changing it
### Changing the logic for opening a specific asset type
1. Locate the `switch` statement inside the `open(entry: AssetEntry)` method.
2. Add a new `case` matching the asset type.
3. Implement the necessary logic, potentially calling a new method or service function.
4. Ensure the new asset type is correctly registered in `AssetKinds` (if applicable) and that the corresponding menu action is defined in `backgroundActions()` or `itemActions()`.

### Modifying Model Import Behavior
1. Adjust the initial state setup in `importModels(models)` to change how `importReports` are initialized.
2. Modify the `reimport` method to change how `ModelImportService.importModel` is called or how the resulting report is merged into `importReports`.
3. To change the default placement behavior after import, modify `placeImported(report: ModelImportReport)`.

### Altering Context Menu Options
1. Modify `itemActions(targets: AssetEntry[])` to add or remove menu items based on asset properties (e.g., checking for `file.type === 'shadergraph'`).
2. If adding a new action, implement the corresponding handler in `onMenuPick(id: string)`.
3. If the action requires a new UI element, update `backgroundActions()` or `itemActions()` accordingly.

## Contracts & pitfalls
- The component relies heavily on `AssetsExplorerService` to maintain the authoritative state of the asset system (`svc.selectedEntries()`, `svc.currentFolder()`, etc.). Changes to service behavior must be mirrored here.
- `open(entry)` relies on `AssetKinds.ofType(entry.type).open` to correctly route asset opening; modifying asset types requires updating this mapping.
- `onItemClick` assumes that if `entry.kind === 'file'`, the asset should be set in `EditorStateService` using `entry.id`, `entry.name`, etc.
- Drag and drop relies on `AssetDrag` utility to correctly identify entities or files from the event data.
- `openShaderNode` requires a valid `project` ID from `AssetsExplorerService.projectId()`.

## Configuration
No configuration.
