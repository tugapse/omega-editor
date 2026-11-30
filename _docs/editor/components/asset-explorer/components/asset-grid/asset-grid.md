## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AssetGridComponent | [src/editor/components/asset-explorer/components/asset-grid/asset-grid.ts](/src/editor/components/asset-explorer/components/asset-grid/asset-grid.ts) |

This component is responsible for rendering a grid view of assets, allowing users to browse and interact with collections of assets within the editor interface. It manages the display of assets based on a provided active folder and tracks which asset node is currently selected.

Architecturally, `AssetGridComponent` functions as a primary UI component within the asset explorer subsystem. It consumes asset data via inputs (`activeFolder`, `selectedNodeId`) and emits events (`itemClick`, `itemDoubleClick`, `contextMenu`) to notify parent components of user interactions, integrating it into the broader editor state management flow.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `activeFolder` | Input | Required input defining the folder whose assets are currently being displayed. |
| `selectedNodeId` | Input | Optional input providing the ID of the asset node currently selected in the grid. |
| `itemClick` | Output | Emitted when an asset item within the grid is clicked. |
| `itemDoubleClick` | Output | Emitted when an asset item within the grid is double-clicked. |
| `contextMenu` | Output | Emitted when a context menu is requested over an asset item, providing the event and asset node. |
| `onDragStart` | Method | Handles the start of a drag operation on an asset, setting necessary data transfer payloads for dropping onto inspector fields. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component utilizes Angular's `input` and `output` mechanisms to manage data flow. The `onDragStart` method serializes asset information into the `dataTransfer` object, specifically using the constant `OMEGA_ASSET_DRAG_TYPE` to identify the asset being dragged.
- **Side Effects:** The `onDragStart` method interacts with the browser's `DragEvent` API, which is an external browser environment interaction.
- **Error Handling:** The `onDragStart` method includes a guard clause to immediately return if `event.dataTransfer` is missing or if the asset's type is 'folder', preventing invalid drag operations.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [IAsset](/src/editor/interfaces/asset.interface.md), [DraggedAsset](/src/editor/scene/texture-refs.md), [OMEGA_ASSET_DRAG_TYPE](/src/editor/scene/texture-refs.md), [AssetIcons](/src/editor/components/asset-explorer/components/asset-grid/asset-grid.ts), [Icon](/src/app/components/icon/icon.md)