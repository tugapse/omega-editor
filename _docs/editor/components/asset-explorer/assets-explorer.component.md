## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **AssetsExplorerComponent** | [src/editor/components/asset-explorer/assets-explorer.component.ts](/src/editor/components/asset-explorer/assets-explorer.component.ts) |

This component serves as the primary user interface for browsing, selecting, and managing assets within the editor environment. It provides multiple views—Asset Tree and Asset Grid—allowing users to navigate the project's asset library. Its core responsibility is to bridge the gap between the static asset data structure and the interactive editor workflow, handling selection, context menus, and asset placement into the scene.

Architecturally, `AssetsExplorerComponent` functions as a major UI controller. It heavily relies on dependency injection to access state management services like [EditorStateService](/src/editor/services/editor-state.service.md) and [AssetsExplorerService](/src/editor/components/asset-explorer/assets-explorer.service.md). It orchestrates interactions with the [EditorService](/src/editor/services/editor.service.md) and [SceneTreeService](/src/editor/services/scene-tree.service.md) to facilitate actions like importing models or modifying the scene state.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `AssetsExplorerComponent.isModel` | Static Method | Checks if an `IAsset` node represents a model file (FBX or DAE) that can be placed in the scene. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by subscribing to the active project ID via `EditorStateService`. It uses `effect` to automatically trigger `refreshTree()` whenever the active project changes. User interactions trigger state changes in `AssetsExplorerService` (e.g., `selectNode`, `activateFolder`). Model placement involves calling `instantiateModel` from `omega-game-engine`, which uses `resolveProjectImage` to find corresponding texture assets within the project structure. Context menus and creation menus manage UI visibility based on mouse events.
- **Side Effects:** Interacts heavily with external state and services. It makes network calls via `AssetService` during asset uploads (`toggleCreateMenu`). It mutates the editor state by calling methods on `EditorStateService` and emits events on `EditorService.onSceneUpdated`.
- **Error Handling:** Catches errors during model instantiation (`addModelToScene`) and displays an alert to the user. Asset creation errors are logged and result in a user-facing alert.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`, `@angular/core`
- **Internal:** [EditorStateService](/src/editor/services/editor-state.service.md), [IAsset](/src/editor/interfaces/asset.interface.md), [AssetsExplorerService](/src/editor/components/asset-explorer/assets-explorer.service.md), [AssetContextMenuComponent](/src/editor/components/asset-explorer/components/asset-context-menu/asset-context-menu.md), [AssetCreateMenuComponent](/src/editor/components/asset-explorer/components/asset-create-menu/asset-create-menu.md), [AssetGridComponent](/src/editor/components/asset-explorer/components/asset-grid/asset-grid.md), [AssetTreeComponent](/src/editor/components/asset-explorer/components/asset-tree/asset-tree.md), [AssetsUploadTriggerService](/src/editor/components/asset-explorer/assets-upload-triger.service.md), [LoadingService](/src/app/services/loading.service.md), [AssetService](/src/app/api/services/asset.service.md), [EditorService](/src/editor/services/editor.service.md), [SceneTreeService](/src/editor/services/scene-tree.service.md)