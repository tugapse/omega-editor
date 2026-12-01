## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **MovableDirective** | [src/editor/directives/moveable.directive.ts](/src/editor/directives/moveable.directive.ts) |

This directive provides functionality to make a host HTML element both draggable and resizable within its viewport. It manages the complex logic required to track mouse movements, calculate new positions and dimensions, and apply these transformations to the host element using CSS transforms. It supports configuration via inputs to specify which child elements act as the drag and resize handles.

This component functions as a low-level UI utility layer, enhancing the interactivity of elements within the editor. It operates directly on the host DOM element, managing state via Angular Signals and interacting with the rendering pipeline provided by `Renderer2`. It is designed to be applied declaratively to any element requiring dynamic positioning or sizing.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `movableHandleId` | Input | Required string ID of the child element used to initiate dragging. |
| `resizeHandleId` | Input | Optional string ID of the child element used to initiate resizing. If omitted, a default handle is created. |
| `showResize` | Input | Boolean flag determining if resizing functionality should be enabled. |
| `initialX` | Input | Optional number specifying the starting X translation in pixels, overriding computed styles. |
| `initialY` | Input | Optional number specifying the starting Y translation in pixels, overriding computed styles. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The directive initializes by locating the specified drag and resize handles. It reads the host element's current `transform` style upon initialization. Dragging is initiated on `mousedown` over the drag handle, tracking movement via `document:mousemove` and applying updates via `requestAnimationFrame` to maintain smoothness. Resizing follows a similar pattern, calculating new width/height based on mouse delta from the resize handle. Both operations are terminated upon `document:mouseup`.
- **Side Effects:** Mutates the global `document.body` cursor style during active dragging/resizing. It directly manipulates the host element's CSS properties (`transform`, `width`, `height`, `cursor`) using `Renderer2`.
- **Error Handling:** It includes logic to check for the existence of handles and automatically creates a default resize handle if `resizeHandleId` is missing and `showResize` is true. It uses `cancelAnimationFrame` in `ngOnDestroy` to clean up pending animation frames.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** None