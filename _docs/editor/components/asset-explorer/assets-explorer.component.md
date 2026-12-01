## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **AssetsExplorerComponent** | [editor/components/asset-explorer/assets-explorer.component.ts](/editor/components/asset-explorer/assets-explorer.component.ts) |

This component serves as the primary user interface for browsing, managing, and interacting with assets within the editor environment. It aggregates multiple sub-components—such as the asset tree, grid view, and context menus—to provide a comprehensive asset explorer experience, supporting features like drag-and-drop, searching, and asset placement into the scene.

Architecturally, `AssetsExplorerComponent` acts as a high-level view controller for asset management. It relies heavily on `AssetsExplorerService` to manage the core state of assets, while coordinating interactions with services like [EditorSettingsService](/editor/services/editor.settings.md), [EditorService](/editor/services/editor.service.md), and [AssetThumbnailService](/editor/components/asset-explorer/asset-thumbnail.service.md) to handle rendering, persistence, and visual feedback across both docked and floating window modes.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `showDockedAssetExplorer` | Function | Opens the Asset Explorer docked in the footer of the editor, updating settings and state. |
| `AssetsExplorerComponent` | Class | The main component managing asset browsing UI and logic. |
| `onItemClick` | Method | Handles a click event on an asset entry, selecting it and potentially triggering scene/editor actions. |
| `open` | Method | Handles double-click or Enter actions on an asset entry, initiating opening, placement, or previewing. |
| `placeInScene` | Method | Attempts to place a given asset entry into the currently active scene. |
| `importModels` | Method | Initiates the process of importing multiple 3D models as prefabs. |
| `reimport` | Method | Re-imports a specific model using provided settings from an import report. |
| `placeImported` | Method | Places a prefab resulting from a successful model import into the scene. |
| `closeImport` | Method | Clears the model import reports and returns focus to the explorer. |
| `createPrefabFromEntity` | Method | Converts an entity currently in the scene into a prefab asset and saves it to the specified folder. |
| `onThumbVisible` | Method | Requests thumbnail generation for a file based on its type and metadata. |
| `showPreview` | Method | Opens a preview modal/view for an image asset by fetching its full URL. |
| `commitRename` | Method | Commits a pending rename operation for an asset entry. |
| `cancelRename` | Method | Cancels any active rename operation. |
| `startRename` | Method | Initiates the rename process for a selected asset entry. |
| `openItemMenu` | Method | Displays the context menu when an item is clicked, allowing selection of specific actions. |
| `openBackgroundMenu` | Method | Displays the context menu when the background area of the explorer is clicked. |
| `openTreeMenu` | Method | Displays the context menu when a specific folder in the asset tree is clicked. |
| `onMenuPick` | Method | Executes the action corresponding to the ID selected from the context menu. |
| `goTo` | Method | Navigates the asset explorer view to a specified folder, respecting current state constraints. |
| `showUsages` | Method | Loads and notifies the user about which scenes or assets are using a selected file. |
| `onNew` | Method | Creates a new asset (folder, scene, or script) in the current context. |
| `openUpload` | Method | Opens the file upload dialog, targeting the current folder or a specified path. |
| `onItemDragStart` | Method | Sets up drag data when an asset entry begins to be dragged. |
| `onDropOnFolder` | Method | Handles dropping files or entities onto a folder, triggering moves or uploads. |
| `onCrumbDragOver` | Method | Prevents default behavior when dragging over the breadcrumb path. |
| `onRootDragEnter` | Method | Tracks when a drag operation enters the root area, indicating desktop file drag. |
| `onRootDragLeave` | Method | Tracks when a drag operation leaves the root area. |
| `onRootDragOver` | Method | Handles drag over events on the root area, setting the drop effect. |
| `onRootDrop` | Method | Handles dropping files or entities onto the root area. |
| `focus` | Method | Programmatically focuses the root element of the explorer component. |
| `onKeydown` | Method | Handles keyboard shortcuts and navigation within the explorer. |
| `onSearch` | Method | Updates the search query in the service, filtering the view. |
| `toggleNewMenu` | Method | Toggles the visibility of the "New" menu overlay. |
| `toggleDock` | Method | Switches the explorer between its docked footer view and a floating window. |
| `onBackgroundClick` | Method | Clears selection and focuses the explorer when clicking the background. |
| `startTreeResize` | Method | Initiates a mouse event listener to allow resizing of the asset tree panel. |
| `joinPath` | Function | Utility function for joining file paths. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages state derived from `AssetsExplorerService` via computed signals (`selectedFile`, `selectedFolder`, `selectionSummary`). It uses Angular `effect` hooks to react to state changes, such as loading asset usages when a file is selected. Menu interactions are handled by building an array of `MenuAction` objects based on the selected targets and then invoking the corresponding action via `onMenuPick`. Drag and drop logic manages state transitions (`dragDepth`, `desktopDrag`) to correctly route dropped items to either a folder or the root area.
- **Side Effects:** The component extensively interacts with external state and services. It calls `settings.saveSettings()` to persist UI configuration. It interacts with the network via `AssetService` (e.g., `uploadAsset`, `download`) and `AssetThumbnailService` (e.g., `request`, `fullImageUrl`). It mutates the editor state via `EditorStateService` when an asset is selected or opened.
- **Error Handling:** Errors during asset placement (`placeInScene`) or previewing (`showPreview`) are caught, logged to the console, and reported to the user via `AssetsExplorerService.notify()` using the `errorMessage` utility.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`, `@angular/core`
- **Internal:** [EditorSettingsService](/editor/services/editor.settings.md), [EditorService](/editor/services/editor.service.md), [WindowService](/editor/services/window.service.md), [EditorStateService](/editor/services/editor-state.service.md), [AssetContextMenuComponent](/editor/components/asset-explorer/components/asset-context-menu/asset-context-menu.md), [AssetGridComponent](/editor/components/asset-explorer/components/asset-grid/asset-grid.md), [AssetTreeComponent](/editor/components/asset-explorer/components/asset-tree/asset-tree.md), [AssetsUploadTriggerService](/editor/components/asset-explorer/assets-upload-triger.service.md), [AssetsExplorerService](/editor/components/asset-explorer/assets-explorer.service.md), [AssetThumbnailService](/editor/components/asset-explorer/asset-thumbnail.service.md), [AssetPlacementService](/editor/components/asset-explorer/asset-placement.service.md), [AssetService](/src/app/api/services/asset.service.md)