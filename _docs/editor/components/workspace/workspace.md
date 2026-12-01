## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| WorkspaceComponent | [src/editor/components/workspace/workspace.ts](/src/editor/components/workspace/workspace.ts) |

This component is responsible for rendering and managing the layout of the editor workspace, including resizable panels for the left sidebar, right sidebar, and footer area. Its primary function is to provide interactive resizing handles that allow users to dynamically adjust the dimensions of these structural components during editing sessions.

As a core UI component, `WorkspaceComponent` acts as a presentation layer element within the application's view hierarchy. It relies on the [EditorService](/editor/services/editor.service.md) to notify the underlying editor canvas when a resize operation is complete, ensuring the editor content adapts correctly to the new layout dimensions.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `showLeft` | Input | Boolean input controlling the visibility of the left panel. |
| `showRight` | Input | Boolean input controlling the visibility of the right panel. |
| `showFooter` | Input | Boolean input controlling the visibility of the footer panel. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component implements drag-and-drop resizing functionality using `@HostListener` hooks for `mousemove` and `mouseup` events on the `document`. When resizing begins, it captures initial mouse coordinates and component dimensions. During movement, it calculates the delta between the current mouse position and the starting position, updating `leftWidth`, `rightWidth`, or `footerHeight` accordingly, while enforcing minimum size constraints (e.g., `Math.max(50, ...)`). Upon release, it triggers a canvas resize request via `editorService.requestCanvasResize()`.
- **Side Effects:** Mutates global state by changing `document.body.style.cursor` during resizing. It also calls `this.editorService.requestCanvasResize()` upon mouse up, which implies interaction with the editor's state management or rendering pipeline.
- **Error Handling:** The component uses `Math.max(50, ...)` to prevent dimensions from becoming negative or zero during resizing, acting as a boundary check.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [EditorService](/editor/services/editor.service.md)