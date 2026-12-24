# AssetsExplorerComponent (`src/editor/assets/explorer/assets-explorer.component.ts`)

This component renders the Asset Explorer panel, managing the display of assets via a tree view, grid view, and providing context menus, drag-and-drop functionality, and asset lifecycle interactions.

## Look here to
- How do I change the logic for opening a specific asset type (e.g., 'scene' vs 'shadergraph')?
- Where is the logic to handle dropping files onto the explorer panel or a folder?
- How can I modify the available actions in the context menu for selected assets?
- What controls the visibility between the docked footer view and a floating window?
- How is the thumbnail generation triggered for different asset types?
- Where is the logic for importing models as prefabs from the explorer?

## Not here
- The definition of asset types and their properties: See [editor/assets/explorer/asset-types.md](/editor/assets/explorer/asset-types.md).
- The core logic for asset file system operations (e.g., moving, renaming): Handled by [app/api/services/asset.service.md](/app/api/services/asset.service.md).
- The specific UI components for displaying assets: See [editor/assets/explorer/components/asset-grid/asset-grid.md](/editor/assets/explorer/components/asset-grid/asset-grid.md) and [editor/assets/explorer/components/asset-tree/asset-tree.md](/editor/assets/explorer/components/asset-tree/asset-tree.md).
- The definition of menu actions: See [editor/assets/explorer/components/asset-context-menu/asset-context-menu.md](/editor/assets/explorer/components/asset-context-menu/asset-context-menu.md).

## How it works
### Asset Interaction Flow (Click/Double-Click)
1. User clicks an asset entry, triggering `onItemClick`, which selects the entry via `svc.clickSelect` and updates the editor state if the entry is a file.
2. User double-clicks or presses Enter, triggering `open(entry)`.
3. `open(entry)` checks for trash status and then uses `AssetKinds.ofType(entry.type).open` to route the action (e.g., `openScene`, `showPreview`, `openShaderGraph`).
4. If no specific handler matches, it checks `AssetPlacementService.isPlaceable(entry)` and calls `placeInScene(entry)` or defaults to `svc.download(entry)`.

### Context Menu Flow
1. User right-clicks an entry, triggering `openItemMenu`, which gathers selected entries and calls `showMenu`.
2. `showMenu` displays the menu using actions derived from `itemActions(targets)` and the current folder context.
3. User selects an action, triggering `onMenuPick(id)`.
4. `onMenuPick` executes the corresponding logic (e.g., `open`, `placeInScene`, `importModels`) based on the action ID.

### Model Import Flow
1. User initiates import via context menu or `onRootDrop`, calling `importModels(models)`.
2. `importModels` sets the `importBusy` state and calls `this.imports.importModels(models)`.
3. Upon success, `importReports` is updated, and `svc.refresh()` is called.
4. If a prefab is generated, `placeImported(report)` is called to place the resulting prefab in the scene.

### File Upload Flow
1. Upload is triggered via context menu (`uploadHere`) or drag-and-drop (`onRootDrop`).
2. `openUpload` is called, which subscribes to `AssetsUploadTriggerService.openUploadDialog`.
3. Upon receiving the upload summary, `svc.refresh()` is called, and if models were uploaded, `importModels` is called.

## Changing it
### Changing how a specific asset type opens
1. Modify the `switch` statement inside `open(entry)` in `open(entry)`.
2. Implement or adjust the corresponding handler method (e.g., `openShaderGraph` or `openAnimation`).
3. Ensure any necessary service calls (like `this.svc.openScene(entry)`) are correctly awaited or handled if they are asynchronous.

### Modifying Context Menu Actions
1. Update the `itemActions(targets)` method to include or exclude specific `MenuAction` definitions.
2. If a new action is added, implement the corresponding handler in `onMenuPick(id)`.
3. If the action relies on specific file properties, ensure the checks in `itemActions` (e.g., `file.type === 'shadergraph'`) are correct.

### Adjusting Drag and Drop Behavior
1. Modify `onDropOnFolder` to change the logic for handling dropped entities (e.g., changing `createPrefabFromEntity` to call a different placement service).
2. Adjust `onRootDrop` to change the default behavior when dropping files onto the root area.

## Contracts & pitfalls
- The component relies heavily on `AssetsExplorerService` (`svc`) to maintain the single source of truth for selection, navigation, and asset state. Changes to `svc` contracts will break this component.
- State signals (`menu`, `newMenuOpen`, `desktopDrag`, `preview`, `importReports`) must be managed correctly across asynchronous operations to prevent race conditions.
- `open(entry)` relies on `AssetKinds.ofType(entry.type).open` to correctly map asset types to opening logic; ensure this mapping is exhaustive for new types.
- When creating prefabs from entities (`createPrefabFromEntity`), the component assumes the `editor.scene` object is available and that `animationPreview.atRest` will successfully capture the state.

## Configuration
No configuration.
