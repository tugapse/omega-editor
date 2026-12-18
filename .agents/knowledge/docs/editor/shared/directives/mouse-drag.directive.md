# DragHandleDirective (`editor/shared/directives/mouse-drag.directive.ts`)

This directive adds drag-and-drop functionality to an HTML element, allowing it to be moved along specified axes by emitting detailed movement events.

## Look here to
- How to change the minimum pixel movement required before a drag event fires (`movementThreshold`).
- How to restrict dragging to only the X or Y axis (`dragMode`).
- Where to set the CSS cursor style applied during a drag operation (`dragCursor`).
- How to ensure event listeners are cleaned up when the directive is removed.

## Not here
- The logic for consuming the emitted drag events (this is handled by the parent component).
- The definition of the `DragEventData` structure (it is used here but defined in this file).

## How it works
### Initializing Drag Operation
1. The process starts when `onMouseDown` is triggered on the host element.
2. `onMouseDown` prevents default browser behavior, sets `isDragging` to true, and records the starting coordinates (`startX`, `startY`).
3. It modifies the `document.body` cursor to `dragCursor` and adds the `no-select` class.
4. Global listeners for `mousemove` (`onMouseMove`) and `mouseup` (`onMouseUp`) are attached to the `document`.

### Tracking Movement
1. When `onMouseMove` fires, it checks if `isDragging` is true.
2. It applies restrictions: if `dragMode` is 'horizontal', `deltaY` is forced to 0; if 'vertical', `deltaX` is forced to 0.
3. It checks if the absolute movement in X or Y exceeds `movementThreshold`. If not, it exits.
4. If the threshold is met, it calculates `deltaX`, `deltaY`, `distanceX`, and `distanceY`, then emits the `drag` event containing this data.

### Terminating Drag Operation
1. When `onMouseUp` fires, it sets `isDragging` to false and clears the reference to the element.
2. It restores the original cursor style and removes the `no-select` class from `document.body`.
3. It detaches the global `mousemove` and `mouseup` listeners.
4. `ngOnDestroy` calls `onMouseUp` to guarantee cleanup.

## Changing it
### Changing the Drag Threshold
1. Modify the `movementThreshold` input property on the host element in the template.
2. If the default behavior (0) is too sensitive, increase the value in the template binding.

### Implementing Scale Logic
1. Implement logic within `onMouseMove` to utilize the `scale` input property when calculating movement or emitting data.
2. Ensure any related state management or consumption logic is updated to handle scaled coordinates.

## Contracts & pitfalls
- The directive relies on the host element being the element that initiates the drag via `mousedown`.
- The directive modifies the global `document.body` cursor and adds the `no-select` class; ensure these side effects are acceptable for the application context.
- The `dragMode` logic forces one delta component to zero; if this restriction is not desired, change the conditional logic in `onMouseMove`.
- The `scale` input is currently unused in the directive's logic.

## Configuration
No configuration.
