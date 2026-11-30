## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **WorkspaceComponent** | [src/editor/components/workspace/workspace.ts](/src/editor/components/workspace/workspace.ts) |

This component is responsible for rendering the main workspace layout, which includes resizable panels for the left editor area, right editor area, and a footer section. Its primary function is to manage the interactive resizing behavior of these panels, allowing users to dynamically adjust the dimensions of the layout elements via mouse interaction.

Architecturally, `WorkspaceComponent` acts as a primary UI component within the editor interface. It utilizes the `EditorService` to communicate layout changes back to the core editing engine, ensuring that the underlying canvas or editor view updates correctly after a resize operation is completed.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `WorkspaceComponent` | Class | Manages the structure and interactive resizing of the editor workspace panels. |
| `showLeft` | Input | Boolean flag controlling the visibility of the left panel. |
| `showRight` | Input | Boolean flag controlling the visibility of the right panel. |
| `showFooter` | Input | Boolean flag controlling the visibility of the footer panel. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component implements drag-and-drop resizing functionality using `@HostListener` hooks on `document:mousemove` and `document:mouseup`. It tracks the initial state (mouse coordinates and panel dimensions) when `startResize` is called. During mouse movement, it calculates the delta from the start point and updates `leftWidth`, `rightWidth`, or `footerHeight` based on which panel is being resized, ensuring minimum size constraints are met.
- **Side Effects:** Mutates global state by setting `document.body.style.cursor` during resizing. It also calls `this.editorService.requestCanvasResize()` upon mouse release to notify the editor service of the final dimensions.
- **Error Handling:** Uses `Math.max(50, ...)` to enforce a minimum size constraint (50 units) on all dimensions during resizing, preventing negative or zero-sized panels.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [EditorService](/src/editor/services/editor.service.ts)