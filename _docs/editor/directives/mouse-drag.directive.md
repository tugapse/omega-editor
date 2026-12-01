## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| DragHandleDirective | [src/editor/directives/mouse-drag.directive.ts](/src/editor/directives/mouse-drag.directive.ts) |

This directive provides granular drag-and-drop functionality to an HTML element, allowing it to be manipulated by the user across the screen. It manages the entire lifecycle of a drag operation, from initiation via `mousedown` to termination via `mouseup`, ensuring that movement events are captured reliably even if the mouse moves outside the element's bounds.

The directive acts as a specialized UI controller, attaching global event listeners to the `document` to track movement. It emits a structured `DragEventData` object upon significant movement, which is intended to be consumed by a parent component responsible for updating the position of the element being dragged.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `DragMode` | Type | Defines the allowed axis for dragging: 'horizontal', 'vertical', or 'both'. |
| `DragEventData` | Interface | Contains movement metrics: `deltaX`, `deltaY` (change since last event), `distanceX`, and `distanceY` (total distance from start). |
| `DragHandleDirective` | Class | Implements drag functionality. Accepts inputs like `dragMode` and `movementThreshold`, and emits the `drag` event. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The directive initializes drag state upon `mousedown`, recording start coordinates. It then listens globally for `mousemove` and `mouseup`. During `mousemove`, it calculates movement, applies restrictions based on `dragMode` (zeroing out delta in the restricted axis), and emits the `drag` event only if the movement exceeds `movementThreshold`. On `mouseup`, it cleans up listeners and restores the document body's cursor.
- **Side Effects:** Mutates global state by changing the CSS `cursor` style and adding/removing the `no-select` class on `document.body`. It attaches and detaches event listeners to the global `document` object.
- **Error Handling:** The directive includes cleanup logic in `ngOnDestroy` which calls `onMouseUp()` to ensure event listeners are detached, preventing memory leaks.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** None