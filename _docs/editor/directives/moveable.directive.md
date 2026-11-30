## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| MovableDirective | [src/editor/directives/moveable.directive.ts](/src/editor/directives/moveable.directive.ts) |

This directive is responsible for transforming a host HTML element into a draggable and/or resizable component within the viewport. It manages the complex interaction logic required for smooth movement and scaling, allowing users to manipulate the element's position and dimensions via specific child elements designated as handles.

Architecturally, `MovableDirective` acts as a low-level UI behavior utility applied directly to elements in the template. It encapsulates the physics and event handling for movement, relying on Angular's `Renderer2` for DOM manipulation and Angular Signals for state management, fitting into the presentation layer of the application.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `movableHandleId` | Input | Required string ID of the child element used to initiate dragging. |
| `resizeHandleId` | Input | Optional string ID of the child element used to initiate resizing. If omitted, a default handle is created. |
| `showResize` | Input | Boolean flag determining if resizing functionality should be enabled. |
| `initialX` | Input | Optional number specifying the starting X coordinate (in pixels) for the element's transform. |
| `initialY` | Input | Optional number specifying the starting Y coordinate (in pixels) for the element's transform. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The directive initializes by locating the specified drag and resize handles. It reads the element's existing CSS `transform` property to set initial state if `initialX`/`initialY` are not provided. Dragging is handled by listening to `mousedown` on the handle, followed by `mousemove` on the document, and updating the element's `transform` property using `requestAnimationFrame` for smooth updates, while clamping the movement within viewport boundaries. Resizing follows a similar pattern, calculating new width/height based on mouse delta and applying them directly to the element's style.
- **Side Effects:** Mutates the DOM by adding/removing CSS classes (`dragging`, `resizing`) and setting inline styles on the host element and `document.body` (for cursor changes). It also interacts with the global `window` object for `getBoundingClientRect` and `innerWidth`/`innerHeight`.
- **Error Handling:** Fallback logic is implemented in `ngOnInit` to automatically create a default resize handle if `resizeHandleId` is missing and `showResize` is true. The `ngOnDestroy` hook ensures `cancelAnimationFrame` is called to prevent memory leaks.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** None