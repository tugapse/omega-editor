## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **asset-drag** | [editor/components/asset-explorer/asset-drag.ts](/editor/components/asset-explorer/asset-drag.ts) |

This component provides utility functions and constants necessary for managing data transfer during drag-and-drop operations within the asset explorer interface. It defines specific MIME types to distinguish between different types of data being dragged, such as lists of asset keys for internal movement, or unique identifiers for scene entities.

It serves as a low-level utility layer within the asset explorer module, acting as the interface between the UI drag events and the application's data structures. It relies on definitions from [editor/scene/texture-refs.md](/editor/scene/texture-refs.md) to correctly interpret asset types and entity references.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `OMEGA_ENTRIES_DRAG_TYPE` | Constant | MIME type used to carry keys of explorer entries being dragged. |
| `OMEGA_ENTITY_DRAG_TYPE` | Constant | MIME type used to carry a scene entity's UUID when dragged from the scene tree. |
| `hasDraggedEntity` | Function | Checks if the drag event contains data representing a scene entity. |
| `draggedEntityId` | Function | Retrieves the UUID of the scene entity if one is being dragged. |
| `folderAcceptsDrag` | Function | Determines if the current folder context can accept a drag operation, supporting entries, files, or entities. |
| `hasDraggedEntries` | Function | Checks if the drag event contains data representing explorer entries. |
| `hasDraggedFiles` | Function | Checks if the drag event contains data representing files from the user's local system. |
| `setDragData` | Function | Populates the `dataTransfer` object with appropriate data based on a list of `AssetEntry` objects. |
| `draggedKeys` | Function | Parses the `dataTransfer` object to return the array of entry keys being dragged. |
| `draggedAsset` | Function | Parses the `dataTransfer` object to return the specific `DraggedAsset` payload if a single file was dragged. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The functions primarily inspect the `event.dataTransfer.types` array to determine the nature of the drag operation. `setDragData` serializes arrays of keys or single asset payloads into JSON strings for transport. Error handling in `draggedKeys` and `draggedAsset` uses `try...catch` blocks to safely return empty arrays or `null` upon JSON parsing failure.
- **Side Effects:** None. The component only reads from or writes to the `event.dataTransfer` object provided by the browser event system.
- **Error Handling:** `draggedKeys` and `draggedAsset` implement defensive programming by wrapping data retrieval and parsing in `try...catch` blocks, ensuring the function always returns a predictable value (`[]` or `null`) even if the data transfer object is malformed or missing expected types.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** [editor/scene/texture-refs.md](/editor/scene/texture-refs.md)
- **Internal:** ./asset-paths
