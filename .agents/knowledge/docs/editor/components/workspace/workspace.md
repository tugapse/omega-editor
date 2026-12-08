## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| WorkspaceComponent | [editor/components/workspace/workspace.ts](/editor/components/workspace/workspace.ts) |

This component is responsible for managing the layout and resizability of the main application workspace, which typically contains the editor panels. Its primary function is to provide interactive handles that allow users to dynamically adjust the widths of side panels (left and right) and the height of the footer area.

It acts as a presentation layer controller within the application architecture. It utilizes the [EditorService](/editor/services/editor.service.md) to notify the core editor engine whenever a resize operation is finalized, ensuring the underlying rendering canvas adapts correctly to the new dimensions.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `showLeft` | Input | Boolean flag controlling the visibility of the left panel. |
| `showRight` | Input | Boolean flag controlling the visibility of the right panel. |
| `showFooter` | Input | Boolean flag controlling the visibility of the footer area. |
| `startResize(panel: 'left' | 'right' | 'footer', event: MouseEvent)` | Method | Initiates the resizing process for the specified panel by capturing initial mouse and dimension states. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component tracks the state of resizing (`resizing`) and captures initial coordinates and dimensions upon `startResize`. The `onMouseMove` listener calculates the displacement ($\Delta x, \Delta y$) and updates the component's dimension properties (`leftWidth`, `rightWidth`, `footerHeight`) based on the direction of movement. Upon `onMouseUp`, the resizing state is cleared, and the `EditorService` is called to finalize the dimension change.
- **Side Effects:** Interacts with the DOM by setting `document.body.style.cursor` during resizing. It calls `this.editorService.requestCanvasResize()` upon mouse up, which implies interaction with the application's rendering state.
- **Error Handling:** No explicit exception handling is implemented; resizing logic relies on the presence of the `resizing` state flag to prevent erroneous calculations.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [EditorService](/editor/services/editor.service.md)
