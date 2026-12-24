# MovableDirective (`src/editor/shared/directives/moveable.directive.ts`)

This directive attaches drag and resize functionality to a host HTML element, allowing it to be moved and resized within the viewport based on specified child handles.

## Look here to
- How do I make a host element draggable using `appMovable`?
- How can I customize the resize handle ID or force the creation of a default one?
- Where is the logic to calculate the initial position (`initialX`, `initialY`) from existing CSS transforms?
- How do I emit events when the element finishes dragging or resizing?
- What are the constraints on the host element's CSS (e.g., `position: absolute`)?

## Not here
- The definition or usage of `RandomId` is located in [app/random-id.md](/app/random-id.md).
- The specific implementation details of the Font Awesome icon used for the default resize handle are external to this directive.

## How it works
### Initialization and Handle Setup
1. `ngOnInit` runs: It queries the host element for the element matching `movableHandleId` to set `dragHandleElement`.
2. It checks for `resizeHandleId`: If provided, it queries for it; otherwise, if `showResize` is true, it programmatically creates a default resize handle element, appends it to the host, and sets `resizeHandleElement`.
3. It checks `initialX`/`initialY`: If present, it sets the initial `translateX`/`translateY` signals and applies the transform immediately, exiting initialization.
4. If no initial values are set, it reads the current `transform` style from the host element's computed style to populate `translateX` and `translateY`.

### Dragging Flow
1. `onMouseDown` (on host): If the click is on the `movableHandleId`, `isDragging` is set to true, and the starting drag offsets (`startDragX`, `startDragY`) are recorded.
2. `onMouseMove` (on document): If `isDragging` is true, it calculates the new position based on mouse movement relative to the start point.
3. It clamps the calculated `newTranslateX`/`newTranslateY` between 0 and the viewport boundaries minus the host element's dimensions.
4. It updates the host element's `transform` style using `translateX`/`translateY` signals.
5. `onMouseUp` (on document): If dragging was active, it sets `isDragging` to false, cleans up classes, and emits `dragEnded` if movement occurred.

### Resizing Flow
1. `onMouseDown` (on host): If the click is on the `resizeHandleElement`, `isResizing` is set to true, and the initial width, height, and mouse coordinates are recorded.
2. `onMouseMove` (on document): If `isResizing` is true, it calculates the potential new width/height based on mouse movement relative to the start point.
3. It applies `Math.max` to ensure the new dimensions meet minimums (`minWidth=150`, `minHeight=100`).
4. It updates the host element's `width` and `height` styles directly.
5. `onMouseUp` (on document): If resizing was active, it sets `isResizing` to false and resets the cursor.

## Changing it
### Changing the default resize handle appearance
1. Modify the style properties applied to `newResizeHandle` within `ngOnInit` when `resizeHandleId` is missing.
2. Update the CSS class names (`movable-resize-default-handle`) if necessary.
3. Ensure the Font Awesome dependency is correctly loaded in the application setup.

### Modifying drag/resize boundaries
1. Adjust the clamping logic within `onMouseMove` for dragging by changing `minX`, `minY`, `maxX`, or `maxY`.
2. Adjust the minimum size constraints within `onMouseMove` for resizing by changing `minWidth` or `minHeight`.

## Contracts & pitfalls
- The host element *must* have `position: absolute` or `position: fixed` for movement and resizing to function correctly.
- `movableHandleId` input is required; failure to provide it prevents drag functionality.
- If `resizeHandleId` is provided but the element is not found, a default handle is created only if `showResize` is true.
- The directive relies on `window.getComputedStyle` in `ngOnInit` to correctly parse existing CSS transforms; this parsing logic is complex and brittle.
- The directive uses `requestAnimationFrame` for smooth updates during mouse events; failure to cancel the frame in `ngOnDestroy` can lead to memory leaks.

## Configuration
No configuration.
