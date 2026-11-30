## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| DragHandleDirective | [src/editor/directives/mouse-drag.directive.ts](/src/editor/directives/mouse-drag.directive.ts) |

This directive provides robust drag-and-drop functionality to an HTML element, allowing the user to manipulate the element by clicking and moving it. It manages the entire lifecycle of a drag operation, from initial `mousedown` to final `mouseup`, ensuring that movement events are correctly captured and processed based on configured constraints.

The `DragHandleDirective` functions as a specialized UI utility component within the editor's frontend architecture. It acts as an event emitter, translating raw DOM mouse events into structured `DragEventData` objects that can be consumed by parent components, such as those managing the overall element state or position, potentially interacting with services like [EditorStateService](/services/editor-state.md) if such a service existed in the manifest.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| DragMode | Type | Defines the allowed axis for dragging: 'horizontal', 'vertical', or 'both'. |
| DragEventData | Interface | Contains the movement data emitted during a drag event, including delta and total distance for X and Y axes. |
| DragHandleDirective | Class | Implements the directive logic to enable dragging on a host element. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The directive initializes drag state upon `mousedown`, capturing starting coordinates. It attaches global `mousemove` and `mouseup` listeners to the `document` to ensure tracking continues even if the mouse moves outside the element. During `mousemove`, it calculates `deltaX` and `deltaY`, applies restrictions based on `dragMode` (zeroing out one axis if restricted), and emits the `drag` event only if the movement exceeds the `movementThreshold`. Upon `mouseup`, it cleans up listeners and restores the document body's cursor state.
- **Side Effects:** Mutates global state by changing the `document.body`'s CSS `cursor` style and adding/removing the `no-select` class. It also subscribes to global DOM events (`mousemove`, `mouseup`).
- **Error Handling:** Implements cleanup logic via `ngOnDestroy` and `onMouseUp` to ensure event listeners are detached, preventing memory leaks.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** None