# DragHandleDirective (`src/editor/directives/mouse-drag.directive.ts`)

This directive adds drag-and-drop functionality to an HTML element, allowing movement restricted by horizontal, vertical, or both axes based on input configuration.

## Look here to
- How do I restrict dragging to only the X or Y axis?
- Where is the minimum movement threshold (`movementThreshold`) configured?
- How do I change the default cursor shown during a drag operation?
- How is the `drag` event data structured when emitted?

## Not here
- The actual element being moved: This directive is applied to a "handle" element, which emits the event for a parent component to act upon.
- The component consuming the drag event: The consuming component must handle the `(drag)` output event.

## How it works
### Initiating Drag
1. `onMouseDown` is triggered on the host element.
2. `event.preventDefault()` is called to stop default browser drag behavior.
3. State variables (`isDragging`, `startX`, `startY`) are initialized, and the document body cursor is set using `dragCursor`.
4. Global listeners for `mousemove` and `mouseup` are attached to the `document` via `renderer.listen`.

### Tracking Movement
1. `onMouseMove` is triggered on the `document` while dragging.
2. `deltaX` and `deltaY` are retrieved from `event.movementX` and `event.movementY`.
3. If `dragMode` is 'horizontal', `deltaY` is forced to 0; if 'vertical', `deltaX` is forced to 0.
4. If the absolute movement in either axis exceeds `movementThreshold`, the `drag` event is emitted containing `deltaX`, `deltaY`, `distanceX`, and `distanceY`.

### Stopping Drag
1. `onMouseUp` is triggered on the `document`.
2. The dragging state is reset (`isDragging = false`).
3. The document body cursor is reverted to its `originalCursor`, and the 'no-select' class is removed.
4. The global `mousemove` and `mouseup` listeners are detached.
5. `ngOnDestroy` ensures `onMouseUp` is called when the directive is removed.

## Changing it
### Changing the Drag Mode
1. Update the `dragMode` input binding in the consuming template.
2. If a new mode is needed, update the `DragMode` type definition and modify the logic inside `onMouseMove` to handle the new restriction.

### Adjusting Movement Sensitivity
1. Modify the `movementThreshold` input binding in the consuming template.
2. If the threshold logic needs to be more complex than a simple absolute check, modify the conditional check within `onMouseMove`.

## Contracts & pitfalls
- The directive relies on `mousedown` being the initial trigger; if the user interacts outside the element, the drag operation will not start.
- The `drag` event emission is conditional on `movementThreshold` being exceeded, even if the mouse moves slightly.
- The directive modifies the global `document.body` cursor and adds/removes the `no-select` class; ensure cleanup in `onMouseUp` is robust.
- The `scale` input is currently present but unused in the directive's logic.

## Configuration
No configuration.
