## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AssetDrag | /editor/components/asset-explorer/asset-drag.ts |

This component provides utility functions for managing and interpreting drag-and-drop events specifically related to assets within the editor environment. Its primary responsibility is to serialize and deserialize data related to asset entries (for moving between folders) and scene entities (for creating prefabs), allowing the editor to correctly interpret what is being dragged across different parts of the application interface.

This module functions as a low-level utility layer within the asset explorer component. It acts as a data bridge, translating raw browser `DragEvent` data into structured types like `AssetEntry` and `DraggedAsset`, which are then used by higher-level components, such as those found in [editor/components/asset-explorer/asset-paths.md](/editor/components/asset-explorer/asset-paths.md), to determine the appropriate action upon a drop event.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| OMEGA_ENTRIES_DRAG_TYPE | Constant | String identifier for drag data carrying asset entry keys. |
| OMEGA_ENTITY_DRAG_TYPE | Constant | String identifier for drag data carrying a scene entity's UUID. |
| hasDraggedEntity | Function | Checks if the provided `DragEvent` contains data for a scene entity. |
| draggedEntityId | Function | Retrieves the UUID of the dragged scene entity from the `DragEvent`. |
| folderAcceptsDrag | Function | Determines if the current folder context accepts a drag operation, checking for entries, files, or entities. |
| hasDraggedEntries | Function | Checks if the provided `DragEvent` contains data for asset entries. |
| hasDraggedFiles | Function | Checks if the provided `DragEvent` contains data for files originating from the user's local system. |
| setDragData | Function | Populates the `DragEvent` data transfer object with necessary information, either for asset entries or a single asset file. |
| draggedKeys | Function | Parses the `DragEvent` to return an array of entry keys associated with an explorer drag. |
| draggedAsset | Function | Parses the `DragEvent` to return the specific `DraggedAsset` object if a single-file drag occurred. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The functions primarily rely on checking the `dataTransfer.types` property of the `DragEvent` to determine the nature of the drag. `setDragData` performs serialization (using `JSON.stringify`) of arrays of keys or asset payloads into the `dataTransfer` object. Retrieval functions (`draggedKeys`, `draggedAsset`) perform deserialization (using `JSON.parse`) with error handling.
- **Side Effects:** None. The component only reads from or writes to the `DragEvent.dataTransfer` object, which is transient during the drag operation.
- **Error Handling:** `draggedKeys` and `draggedAsset` use `try...catch` blocks to safely handle potential JSON parsing errors, defaulting to empty arrays or `null` upon failure.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** [editor/scene/texture-refs.ts](/editor/scene/texture-refs.ts), [./asset-paths](/editor/components/asset-explorer/asset-paths.ts)