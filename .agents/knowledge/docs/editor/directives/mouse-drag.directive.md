## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| DragHandleDirective | /editor/directives/mouse-drag.directive.ts |

This component implements the `DragHandleDirective`, which provides native drag-and-drop functionality to an HTML element. Its primary responsibility is to capture mouse events (mousedown, mousemove, mouseup) on a designated handle element and translate physical mouse movement into structured `DragEventData`. It allows configuration of movement constraints (horizontal, vertical, or both) and a minimum movement threshold before an event is emitted.

This directive functions as a low-level interaction layer within the application's UI component architecture. It is designed to be applied to a specific "handle" element, which then broadcasts movement data via its `@Output() drag` event. Parent components consume this event to perform the actual manipulation or movement of other elements, such as those managed by a component utilizing [DragHandleDirective](/editor/directives/mouse-drag.directive.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `DragMode` | Type | Defines the possible modes for the drag directive: 'horizontal', 'vertical', or 'both'. |
| `DragEventData` | Interface | Contains information about the change in mouse position during a drag operation, including delta and total distance for X and Y axes. |
| `DragHandleDirective` | Class | Implements the drag-and-drop functionality. Exposes inputs for configuration (`movementThreshold`, `dragMode`, `dragCursor`) and an output event (`drag`). |

## 3. Implementation Details & Side Effects
- **Core Logic:** The directive initializes drag tracking upon `mousedown`, recording starting coordinates. During `mousemove`, it calculates the change in position, applies restrictions based on `dragMode` (zeroing out one axis if restricted), and emits the `drag` event only if the movement exceeds `movementThreshold`. Upon `mouseup`, it cleans up all listeners and resets the state.
- **Side Effects:** Interacts with the global `document` object by setting and reverting the CSS `cursor` style and adding/removing the `no-select` class to prevent text selection during the drag operation. It attaches and detaches global `mousemove` and `mouseup` listeners.
- **Error Handling:** The directive includes checks (`if (!this.isDragging || !this.currentSpanRef)`) within `onMouseMove` to gracefully handle events fired outside of an active drag session. The `ngOnDestroy` hook ensures cleanup via `onMouseUp()`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [DragHandleDirective](/editor/directives/mouse-drag.directive.ts)
