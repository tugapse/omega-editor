## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **AssetGridComponent** | [editor/components/asset-explorer/components/asset-grid/asset-grid.ts](/editor/components/asset-explorer/components/asset-grid/asset-grid.ts) |

This component is responsible for rendering the contents of an asset directory—files and folders—in a visual grid format, or potentially as a list, based on the provided `ViewMode`. It acts as the primary view layer for displaying asset entries, handling user interactions such as clicks, drag-and-drop operations, and renaming workflows.

Architecturally, `AssetGridComponent` functions as a presentation component within the asset explorer subsystem. It consumes state inputs like `entries`, `mode`, and `sortKey` to render the UI, and emits events (`itemClick`, `dropOnFolder`, etc.) to parent components, such as the main [AssetExplorerService](/path/to/assets-explorer.service.md), allowing the parent to manage the underlying business logic.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `EntryClick` | Interface | Defines the structure for an entry click event, containing the `AssetEntry` and the originating `MouseEvent`. |
| `AssetGridComponent` | Class | The main component managing the rendering and interaction logic for asset entries. |
| `itemClick` | Output | Emits an `EntryClick` when an asset entry is clicked. |
| `itemOpen` | Output | Emits the `AssetEntry` when an entry is opened. |
| `itemMenu` | Output | Emits an `EntryClick` when the context menu is triggered for an entry. |
| `renameCommit` | Output | Emits an object containing the `AssetEntry` and the new base name upon successful rename commit. |
| `renameCancel` | Output | Emits `void` to cancel any ongoing renaming operation. |
| `itemDragStart` | Output | Emits an object containing the `AssetEntry` and `DragEvent` when dragging an item starts. |
| `dropOnFolder` | Output | Emits an object containing the target `folder` path and the `DragEvent` when a drop occurs onto a folder. |
| `sort` | Output | Emits the current `SortKey` when the sorting mechanism is invoked. |
| `visible` | Output | Emits a `FileEntry` when a thumbnail URL is determined and emitted. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages rendering based on input properties (`entries`, `mode`, `sortKey`). It implements `AfterViewChecked` to automatically focus the rename input field when the `renaming` input changes, ensuring a smooth editing experience. It contains utility methods (`editableName`, `folderOf`, `thumb`) for transforming raw `AssetEntry` data into display-ready formats. Drag-and-drop logic is managed via `onDragOver` and `onDrop`, updating the internal `dropTarget` signal.
- **Side Effects:** The component emits events (`output`) which signal external state changes (e.g., committing a rename, initiating a drag operation). The `ngAfterViewChecked` hook performs DOM manipulation (focusing and selecting text in the rename input).
- **Error Handling:** The component relies on input validation (e.g., checking `entry.kind` before performing operations) and uses `preventDefault()` and `stopPropagation()` during drag/drop events to control browser behavior.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/common`, `@angular/core`
- **Internal:** [../../asset-paths](/editor/components/asset-explorer/components/asset-paths/asset-paths.md), [../../assets-explorer.service](/editor/components/asset-explorer/assets-explorer.service.md), [../../asset-drag](/editor/components/asset-explorer/asset-drag/asset-drag.md)