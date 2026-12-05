## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AssetsExplorerComponent | [editor/components/asset-explorer/assets-explorer.component.ts](/editor/components/asset-explorer/assets-explorer.component.ts) |

This component serves as the primary user interface for the Asset Explorer panel within the application. Its core responsibility is to provide a comprehensive view and management interface for all project assets, including file browsing, asset selection, context menu interaction, and asset manipulation (such as placing in the scene or importing models). It encapsulates complex state management via `AssetsExplorerService` to ensure consistency whether the panel is docked in the footer or displayed as a floating window.

Architecturally, `AssetsExplorerComponent` acts as a high-level controller and view aggregator for asset management. It integrates several specialized services—such as [EditorSettingsService](/editor/components/asset-explorer/assets-explorer.component.md) for configuration, [AssetsExplorerService](/editor/components/asset-explorer/assets-explorer.component.md) for state, and [AssetThumbnailService](/editor/components/asset-explorer/assets-explorer.component.md) for visual previews—to present a unified experience. It coordinates interactions between sub-components like [AssetTreeComponent](/editor/components/asset-explorer/assets-explorer.component.md) and [AssetGridComponent](/editor/components/asset-explorer/assets-explorer.component.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `showDockedAssetExplorer` | Function | Opens the Asset Explorer docked in the footer, updating editor settings and state. |
| `AssetsExplorerComponent` | Class | The main component managing the asset explorer UI and logic. |
| `onItemClick` | Method | Handles clicks on individual assets, triggering selection and state updates. |
| `open` | Method | Handles double-click/Enter actions on an asset, initiating opening, previewing, or placing. |
| `placeInScene` | Method | Attempts to place a selected asset into the current scene, handling potential import logic. |
| `importModels` | Method | Initiates the process to import multiple 3D models as prefabs, updating import reports. |
| `reimport` | Method | Re-imports a specific model based on a provided report and settings. |
| `placeImported` | Method | Places a prefab resulting from a model import into the scene. |
| `closeImport` | Method | Clears the model import reports and refocuses the explorer. |
| `createPrefabFromEntity` | Method | Converts an entity currently in the scene into a reusable prefab asset and uploads it. |
| `onThumbVisible` | Method | Requests thumbnail generation for a given asset based on its type. |
| `showPreview` | Method | Fetches and displays a full-size preview image for a selected file. |
| `commitRename` | Method | Finalizes a pending rename operation for an asset. |
| `cancelRename` | Method | Aborts any active rename operation. |
| `startRename` | Method | Initiates the rename mode for a selected asset. |
| `openItemMenu` | Method | Displays the context menu when an item is right-clicked. |
| `openBackgroundMenu` | Method | Displays the context menu when the background area is right-clicked. |
| `openTreeMenu` | Method | Displays the context menu when a folder in the tree view is right-clicked. |
| `onMenuPick` | Method | Executes the action selected from the context menu. |
| `goTo` | Method | Navigates the explorer view to a specified folder path. |
| `showUsages` | Method | Loads and displays information regarding which scenes use a specific asset. |
| `onNew` | Method | Creates a new asset (folder, scene, or script) in the current view. |
| `openUpload` | Method | Opens the file upload dialog, allowing files to be uploaded to the current folder. |
| `onItemDragStart` | Method | Initiates drag operations for a selected asset. |
| `onDropOnFolder` | Method | Handles dropping files or entities onto a folder, triggering moves or uploads. |
| `onCrumbDragOver` | Method | Handles drag-over events on the breadcrumb navigation. |
| `onRootDragEnter` | Method | Handles drag-enter events on the root area of the explorer. |
| `onRootDragLeave` | Method | Handles drag-leave events on the root area of the explorer. |
| `onRootDragOver` | Method | Handles drag-over events on the root area of the explorer. |
| `onRootDrop` | Method | Handles dropping files or entities onto the root area of the explorer. |
| `focus` | Method | Ensures the explorer component receives focus for keyboard navigation. |
| `onKeydown` | Method | Processes keyboard input for navigation, selection, and shortcuts. |
| `onSearch` | Method | Updates the search query and filters the view. |
| `toggleNewMenu` | Method | Toggles the visibility of the "New" asset creation menu. |
| `toggleDock` | Method | Switches the component between docked footer mode and floating window mode. |
| `onBackgroundClick` | Method | Clears selection and closes the new menu upon clicking the background. |
| `startTreeResize` | Method | Initiates a drag operation to resize the asset tree panel width. |
| `joinPath` | Function | Utility function to join path segments. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages the entire asset browsing experience by orchestrating state changes via `AssetsExplorerService`. It handles navigation, selection, and context menu presentation based on user input (clicks, keyboard events, drag/drop). Key logic includes determining if an asset is placeable, managing the lifecycle of model imports, and coordinating the creation of prefabs from scene entities.
- **Side Effects:** The component interacts extensively with external systems. It reads and writes application settings via [EditorSettingsService](/editor/components/asset-explorer/assets-explorer.component.md), communicates with the file system/server via [AssetService](/app/api/services/asset.service.md) for uploads, downloads, and renaming, and manipulates the application's window state via [WindowService](/editor/components/asset-explorer/assets-explorer.component.md). It also triggers canvas resizing on the editor upon docking.
- **Error Handling:** Errors during asset placement or model import are caught, logged to the console, and reported to the user via `svc.notify()` using the `errorMessage` utility. The component checks for `entry.missing` status before attempting to open assets.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`, `@angular/core`
- **Internal:** [EditorSettingsService](/editor/components/asset-explorer/assets-explorer.component.md), [EditorService](/editor/components/asset-explorer/assets-explorer.component.md), [WindowService](/editor/components/asset-explorer/assets-explorer.component.md), [EditorStateService](/editor/components/asset-explorer/assets-explorer.component.md), [AssetsExplorerService](/editor/components/asset-explorer/assets-explorer.component.md), [AssetThumbnailService](/editor/components/asset-explorer/assets-explorer.component.md), [AssetPlacementService](/editor/components/asset-explorer/assets-explorer.component.md), [AssetService](/app/api/services/asset.service.md), [ModelImportService](/editor/components/asset-explorer/assets-explorer.component.md)
