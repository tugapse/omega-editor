## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **AssetsExplorerService** | [src/editor/components/asset-explorer/assets-explorer.service.ts](/src/editor/components/asset-explorer/assets-explorer.service.ts) |

This service is responsible for managing the entire state and interaction logic of the Asset Explorer component within the editor. Its primary responsibility is to load, structure, manipulate, and provide access to project assets, transforming raw API responses into a navigable, tree-like data structure that the UI can render.

It acts as a central state management layer for asset browsing, coordinating between the low-level data fetching provided by [AssetService](/app/api/services/asset.service.md) and the application's global state managed by [EditorStateService](/src/editor/components/asset-explorer/editor-state.service.md). It encapsulates all business logic related to asset creation, selection, renaming, and deletion.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `loadProjectAssets(projectId: string, projectName: string = 'Project Root')` | Method | Fetches all assets for a given project ID, builds the asset tree, and updates the service state. |
| `selectNode(node: IAsset)` | Method | Handles user selection on a node. If it's a file, it sets the selected asset; if it's a folder/project, it toggles expansion. |
| `activateFolder(node: IAsset)` | Method | Sets a specific folder or project as the currently active context within the explorer. |
| `toggleExpand(node: IAsset)` | Method | Toggles the expanded/collapsed state of a given node by updating the internal `expandedNodes` set. |
| `createAsset(projectId: string, actionType: string, name: string)` | Method | Creates a new asset based on a specified action type (e.g., 'scene', 'code'). It generates appropriate content and uploads it via [AssetService](/app/api/services/asset.service.md). |
| `renameAsset(projectId: string, node: IAsset, newName: string)` | Method | Renames an existing asset by calculating the new virtual path and calling the update method on [AssetService](/app/api/services/asset.service.md). |
| `deleteAsset(projectId: string, node: IAsset)` | Method | Deletes an asset by ID via [AssetService](/app/api/services/asset.service.md) and updates the local state accordingly. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service maintains several reactive state signals (`treeData`, `selectedNodeId`, `expandedNodes`, `activeFolder`) to drive UI updates. The `buildAssetTree` method recursively processes a flat list of assets from the API response, constructing a hierarchical tree structure based on `virtualPath`. Asset creation logic uses a `switch` statement to determine file content, MIME type, and extension based on the `actionType`.
- **Side Effects:** The code interacts with the network via calls to [AssetService](/app/api/services/asset.service.md) for loading, uploading, updating, and deleting assets. It also mutates external state via [EditorStateService](/src/editor/components/asset-explorer/editor-state.service.md) when an asset is selected.
- **Error Handling:** The `createAsset` method handles unknown `actionType` values by logging a warning and returning `null`. The `deleteAsset` method includes logic to clear the selected asset or reset the active folder if the deleted node was the current selection or active context.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`, `@angular/core`
- **Internal:** [IAsset](/src/editor/components/asset-explorer/interfaces/asset.interface.md), [AssetService](/app/api/services/asset.service.md), [EditorStateService](/src/editor/components/asset-explorer/editor-state.service.md), [AssetResponse](/app/api/models/omega-api.models.md)