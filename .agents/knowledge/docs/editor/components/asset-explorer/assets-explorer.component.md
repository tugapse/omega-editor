# AssetsExplorerComponent (`src/editor/components/asset-explorer/assets-explorer.component.ts`)

This component renders the Asset Explorer interface, managing the display of assets, navigation, context menus, and interaction with the editor's asset management services.

## Look here to
- How to programmatically open the Asset Explorer docked in the footer using `showDockedAssetExplorer`.
- Where to find the logic for placing an asset into the current scene via `placeInScene`.
- How to trigger model import processes, including bulk import (`importModels`) or reimporting specific models.
- What controls the visual state of the explorer, such as the `docked` input or the `menu` signal.
- How to handle drag-and-drop operations, specifically dropping files onto a folder (`onDropOnFolder`).
- Where to find the keyboard shortcut handling for actions like renaming (`F2`) or opening (`Enter`).

## Not here
- The core logic for asset file operations (uploading, moving, renaming) is handled by `AssetsExplorerService` ([src/editor/components/asset-explorer/assets-explorer.service.md]).
- The API calls to interact with the backend asset system are defined in `AssetService` ([app/api/services/asset.service.md]).
- Internationalization strings are managed via `scoped` from `i18n/i18n` ([i18n/i18n.md]).

## How it works
### Initializing the Component
1. The component initializes by injecting various services (`AssetsExplorerService`, `AssetThumbnailService`, etc.).
2. An `effect` runs to load usages for the `selectedFile` when it changes, provided the file is not deleted.
3. A second `effect` tracks the `svc.projectId()` to clear cached thumbnails (`thumbs.clear()`) when switching projects.

### Handling Item Clicks
1. `onItemClick` calls `svc.clickSelect` to update selection state.
2. If the clicked entry is a file and not deleted, it updates the editor state via `editorState.setSelectedAsset`.
3. `open(entry)` is the primary entry point for interaction:
    - If the entry is in the trash, it exits.
    - If it's a folder, it calls `svc.navigate(entry.path)`.
    - If it's a scene or prefab, it calls `svc.openScene(entry)` or `svc.openScript(entry)`.
    - If it's an image, it calls `showPreview(entry)`.
    - If it's placeable, it calls `placeInScene(entry)`.
    - Otherwise, it calls `svc.download(entry)`.

### Placing an Asset in Scene
1. `placeInScene(entry)` calls `placement.place(entry)` to get the root object.
2. If placement succeeds, it notifies the user and calls `svc.refresh()` if the placed item was an importable model.
3. Errors are caught and reported via `svc.notify`.

### Model Import Flow
1. `importModels(models)` sets the `importBusy` state and initializes `importReports` for the given models.
2. It calls `imports.importModels(models)` and updates `importReports` upon success, followed by `svc.refresh()`.
3. `reimport` updates the busy state, calls `imports.importModel`, and updates the specific report within `importReports`.

### Menu Interaction Flow
1. A user interaction (click/drag) triggers menu opening, which calls `showMenu` to set the `menu` signal state.
2. `onMenuPick(id)` reads the current `menu` state.
3. Based on the `id`, it executes the corresponding action (e.g., `open(first)`, `placeInScene(first)`, `svc.trashEntries(state.targets)`).

### Drag and Drop Flow
1. `onItemDragStart` sets the drag data using `setDragData` based on selected entries.
2. `onDropOnFolder` checks if the drag originated from an entity (`draggedEntityId`). If so, it calls `createPrefabFromEntity`. If not, it checks for dropped files and calls `openUpload`. If keys are present, it calls `svc.move`.
3. `onRootDrop` handles drops onto the explorer root, creating prefabs from entities or uploading files to the current folder.

## Changing it
### Modifying how assets are placed in the scene
1. Update the logic within `placeInScene` to handle new placement constraints or success/failure reporting.
2. Ensure any changes to placement logic are reflected in the `AssetPlacementService` ([src/editor/components/asset-explorer/asset-placement.service.md]).

### Changing the model import process
1. Adjust the initial state setup in `importModels` if new report fields are required.
2. Modify the `reimport` flow by changing how `imports.importModel` is called or how the resulting `next` report is merged into `importReports`.

### Altering keyboard shortcut behavior
1. Modify the conditional checks within `onKeydown` to change which action is triggered by a specific key combination (e.g., changing `F2` to trigger a different function).
2. Ensure that the `svc.renaming()` state is correctly checked before executing key handlers.

## Contracts & pitfalls
- The component relies heavily on `AssetsExplorerService` to maintain the single source of truth for asset state (`svc.selectedEntries()`, `svc.files()`, etc.).
- `showDockedAssetExplorer` must be called correctly to ensure the UI state (footer tab, window visibility) is synchronized across `EditorSettingsService` and `EditorStateService`.
- When calling `placeInScene`, the component assumes `isImportableModel(entry.name)` correctly identifies models that might need a refresh after placement.
- The `effect` for loading usages relies on `file.deletedAt` being present to prevent loading usages for deleted assets.
- Menu actions rely on the `targets` array containing valid `AssetEntry` objects corresponding to the context of the menu.

## Configuration
No configuration.
