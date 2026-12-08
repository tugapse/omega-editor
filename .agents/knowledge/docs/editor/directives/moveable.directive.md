## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| MovableDirective | [editor/directives/moveable.directive.ts](/editor/directives/moveable.directive.ts) |

This component, `MovableDirective`, is responsible for augmenting a host HTML element to allow it to be both dragged and resized dynamically within the viewport. It achieves this by managing mouse events across the document and applying CSS transformations to control the element's position and dimensions. The directive requires a specified handle ID to initiate dragging and optionally accepts a resize handle ID, automatically creating a default one if none is provided.

Architecturally, this directive functions as a low-level utility layer applied directly to DOM elements. It encapsulates complex interaction logic, abstracting the need for manual event listeners and state management from the consuming component. It interacts with the host element's state, potentially overriding CSS transforms based on initial inputs like [initialX](/editor/directives/moveable.directive.ts) and [initialY](/editor/directives/moveable.directive.ts).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `movableHandleId` | Input | The required ID of the child element within the host that acts as the drag handle. |
| `resizeHandleId` | Input | The optional ID of the child element within the host that acts as the resize handle. |
| `showResize` | Input | Boolean flag determining if resizing functionality should be active. Defaults to true. |
| `initialX` | Input | Starting X coordinate in pixels from the viewport's top-left, used to set the initial transform. |
| `initialY` | Input | Starting Y coordinate in pixels from the viewport's top-left, used to set the initial transform. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The directive initializes by locating the specified drag and resize handles. It reads the host element's current CSS transform to set initial state values. Interaction is managed via `mousedown` on the handles, which triggers state changes (`isDragging` or `isResizing`). Subsequent movement is tracked using `document:mousemove` within a `requestAnimationFrame` loop to ensure smooth updates. The logic clamps the translation values to stay within viewport boundaries during dragging.
- **Side Effects:** The code interacts heavily with the DOM by adding/removing CSS classes (`dragging`, `resizing`), setting inline styles (e.g., `transform`, `width`, `height`), and manipulating the global `document.body` cursor style. It also uses `requestAnimationFrame` for asynchronous rendering updates.
- **Error Handling:** The directive checks if handles are connected before attempting to interact with them. It uses `event.preventDefault()` on `mousedown` and `contextmenu` events when interacting with handles to prevent default browser behaviors.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core` (Directive, ElementRef, HostListener, Renderer2, Input, OnInit, OnDestroy, signal)
- **Internal:** None
