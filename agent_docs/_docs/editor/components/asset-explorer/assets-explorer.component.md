## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **AssetsExplorerComponent** | [editor/components/asset-explorer/assets-explorer.component.ts](/editor/components/asset-explorer/assets-explorer.component.ts) |

This component serves as the primary UI container for browsing, managing, and interacting with project assets within the editor environment. It provides users with multiple views—such as a tree view and a grid view—to navigate the asset library, allowing for selection, context menu actions (like renaming or deleting), and importing assets into the scene.

Architecturally, this component acts as a presentation layer controller, orchestrating interactions between various domain services. It consumes state from [EditorStateService](/src/editor/services/editor-state.service.md) and manages its own UI state (like open menus) while delegating heavy lifting—such as asset loading, scene manipulation, and API communication—to specialized services like [AssetsExplorerService](/editor/components/asset-explorer/assets-explorer.service.md) and [AssetService](/src/app/api/services/asset.service.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `projectId` | Input | Optional string representing the ID of the project to display assets for. |
| `explorerState` | Public Property | An instance of `AssetsExplorerService` exposed to the template for direct signal binding. |
| `createMenuOpen` | Signal | Boolean signal controlling the visibility of the asset creation menu. |
| `contextMenu` | Signal | Object signal managing the visibility, position, and target node of the context menu. |
| `isModel(node: IAsset)` | Static Method | Determines if a given asset node represents a model file (FBX or DAE) that can be placed in the scene. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by subscribing to project ID changes via `EditorStateService` to automatically refresh the asset tree. It handles user interactions like clicking on nodes (selection/folder activation) and context menu events. Asset placement involves calling `instantiateModel` from `omega-game-engine`, which uses `resolveProjectImage` to find texture paths within the project structure. Uploading assets triggers an external dialog via `AssetsUploadTriggerService` and then iterates over results to call `AssetService.uploadAsset` for each item.
- **Side Effects:** Interacts heavily with external state and APIs. It calls `this.explorerState.loadProjectAssets`, `this.apiAssetService.uploadAsset`, and manipulates the scene graph via `editorService.scene` and `sceneTreeService.onEntitySelected`. It also uses `LoadingService` to display progress indicators during asynchronous operations.
- **Error Handling:** Catches errors during model instantiation (`addModelToScene`) and displays an alert to the user. Errors during asset creation or renaming are logged and result in a user-facing alert.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`, `@angular/core`
- **Internal:** [EditorStateService](/src/editor/services/editor-state.service.md), [IAsset](/src/interfaces/asset.interface.md), [AssetsExplorerService](/editor/components/asset-explorer/assets-explorer.service.md), [AssetContextMenuComponent](/editor/components/asset-explorer/components/asset-context-menu/asset-context-menu.md), [AssetCreateMenuComponent](/editor/components/asset-explorer/components/asset-create-menu/asset-create-menu.md), [AssetGridComponent](/editor/components/asset-explorer/components/asset-grid/asset-grid.md), [AssetTreeComponent](/editor/components/asset-explorer/components/asset-tree/asset-tree.md), [AssetsUploadTriggerService](/editor/components/asset-explorer/assets-upload-triger.service.md), [LoadingService](/src/app/services/loading.service.md), [AssetService](/src/app/api/services/asset.service.md), [EditorService](/src/editor/services/editor.service.md), [SceneTreeService](/src/editor/services/scene-tree.service.md)