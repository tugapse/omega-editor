## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AssetTreeComponent | [editor/components/asset-explorer/components/asset-tree/asset-tree.ts](/editor/components/asset-explorer/components/asset-tree/asset-tree.ts) |

This component is responsible for rendering the hierarchical structure of project folders, representing the asset tree view. Its primary function is to allow users to navigate, expand, collapse, and interact with the folder structure, supporting drag-and-drop operations for moving or copying assets into folders.

It serves as a core presentation component within the asset explorer interface. It consumes folder data via the `tree` input and emits events (`open`, `toggle`, `dropOnFolder`) that are consumed by parent controllers or services, such as those found in [editor/components/asset-explorer/components/asset-tree/asset-tree.md] itself, to manage state changes across the application.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `AssetTreeComponent` | Class | Component responsible for rendering the asset folder hierarchy. |
| `tree` | Input | Required input providing the root `FolderNode` structure to display. |
| `current` | Input | Optional input string representing the currently selected path. |
| `expanded` | Input | Input providing a `ReadonlySet` of paths that are currently expanded. |
| `open` | Output | Emits the path of a folder when it is clicked to open. |
| `toggle` | Output | Emits the path of a folder when its expansion state is toggled. |
| `menu` | Output | Emits an object containing the path and mouse event when a context menu is triggered. |
| `dropOnFolder` | Output | Emits an object containing the target folder path and the drag event when an item is dropped onto a folder. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages the visual state of the tree using inputs for the structure (`tree`) and expansion state (`expanded`). It handles drag-and-drop interactions by setting a `dropTarget` signal when `onDragOver` is called, and then emits the final drop event via `onDrop` when the drop occurs on a specific folder path.
- **Side Effects:** Interacts with the DOM via event listeners (`onDragOver`, `onDrop`) to manage drag and drop state, and emits events that signal external state changes (opening, toggling, dropping).
- **Error Handling:** None explicitly documented; relies on Angular's input validation for required properties.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/common`, `@angular/core`
- **Internal:** [editor/components/asset-explorer/components/asset-tree/asset-tree.ts](/editor/components/asset-explorer/components/asset-tree/asset-tree.ts) (via `FolderNode` and `asset-drag` imports)
