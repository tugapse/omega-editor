## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AssetTreeComponent | [src/editor/components/asset-explorer/components/asset-tree/asset-tree.ts](/src/editor/components/asset-explorer/components/asset-tree/asset-tree.ts) |

This component is responsible for rendering the hierarchical structure of project folders within the asset explorer interface. It visualizes the project's folder structure, allowing users to interact with folders by expanding them, opening them, or dropping assets onto them for organizational purposes.

It functions as a primary UI component within the asset explorer module, receiving the folder structure via an input (`tree`) and managing user interactions like drag-and-drop events and folder toggling, which are communicated via its output signals.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `tree` | Input | Required input providing the root `FolderNode` structure to be displayed. |
| `current` | Input | Optional input providing the currently selected path string. |
| `expanded` | Input | Input providing a `ReadonlySet` of folder paths that are currently expanded. |
| `open` | Output | Emits a string representing the path when a folder is clicked to open it. |
| `toggle` | Output | Emits a string representing the path when a folder's expansion state is toggled. |
| `menu` | Output | Emits an object containing the path and `MouseEvent` when a context menu is triggered. |
| `dropOnFolder` | Output | Emits an object containing the target folder path and `DragEvent` when an item is dropped onto a folder. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages drag-and-drop interactions using `onDragOver` and `onDrop`. `onDragOver` sets the `dropTarget` signal to the path of the folder being hovered over, while `onDrop` clears the target and emits the `dropOnFolder` event.
- **Side Effects:** Emits events (`open`, `toggle`, `menu`, `dropOnFolder`) which signal state changes or user actions to parent components.
- **Error Handling:** No explicit error handling mechanisms are present; interactions rely on the validity checks provided by helper functions like `folderAcceptsDrag` and `hasDraggedEntries`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/common`, `@angular/core`
- **Internal:** [../../asset-paths](/src/editor/components/asset-explorer/components/asset-tree/../../asset-paths.md), [../../asset-drag](/src/editor/components/asset-explorer/components/asset-tree/../../asset-drag.md)