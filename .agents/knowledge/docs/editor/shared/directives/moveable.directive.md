# MovableDirective (`src/editor/shared/directives/moveable.directive.ts`)

This directive makes the host HTML element draggable and/or resizable within the viewport, requiring a specified handle ID for dragging.

## Look here to
- How do I enable or disable the default resize handle creation?
- Where do I find the logic for reading the initial `transform` state (translateX/Y) of the element?
- How can I customize the resize handle by providing a specific `resizeHandleId`?
- What controls the viewport boundary clamping during dragging?
- How is the default resize handle constructed if `resizeHandleId` is missing?

## Not here
- The definition of `RandomId` is in [app/random-id.md](/app/random-id.md).
- The structure of the host element (must have `position: absolute` or `fixed`) is documented in the directive's description.

## How it works
### Initialization Flow
1. `ngOnInit` runs: It queries for the element matching `movableHandleId` (the drag handle).
2. It checks for `resizeHandleId`; if not found or if `showResize` is true, it programmatically creates a default resize handle element, appends it to the host, and sets `resizeHandleId` to the new ID.
3. It checks for `initialX` or `initialY` inputs; if present, it sets the initial `translateX`/`translateY` and applies the transform immediately, exiting initialization.
4. If no initial coordinates are provided, it reads the current `transform` style from `window.getComputedStyle` and parses it to set `translateX` and `translateY` signals.

### Dragging Flow
1. `onMouseDown` is triggered on the host element.
2. It checks if the click target is the `resizeHandleElement`. If so, it initiates resizing and returns.
3. If the click target is the `dragHandleElement`, it sets `isDragging` to true, records the starting offset relative to the current transform, and applies the 'dragging' class.
4. `onMouseMove` (on document) is triggered: If `isDragging` is true, it calculates the new position based on mouse movement, clamps the resulting `translateX`/`translateY` between viewport boundaries (0 to `viewportSize - elementSize`), and applies the transform using `requestAnimationFrame`.
5. `onMouseUp` (on document) is triggered: It sets `isDragging` to false, removes the 'dragging' class, and resets the body cursor.

### Resizing Flow
1. `onMouseDown` is triggered on the host element.
2. It checks if the click target is the `resizeHandleElement`. If so, it sets `isResizing` to true, records the initial width/height and mouse coordinates, and applies the 'resizing' class.
3. `onMouseMove` (on document) is triggered: If `isResizing` is true, it calculates the new width/height based on mouse movement from the start point, ensuring dimensions meet minimums (150px width, 100px height), and applies the new dimensions.
4. `onMouseUp` (on document) is triggered: It sets `isResizing` to false, removes the 'resizing' class, and resets the body cursor.

## Changing it
### Changing the minimum size constraints for resizing
1. Modify the `minWidth` and `minHeight` constants within the `onMouseMove` logic inside the `else if (this.isResizing())` block.
2. Ensure any related CSS styles for the host element are updated if the minimum size change affects visual presentation.

### Modifying the drag handle detection logic
1. Adjust the condition within `onMouseDown` that checks if `event.target` or its ancestors match the `dragHandleElement` to include new selectors or logic.
2. Verify that the `movableHandleId` input is correctly populated before this logic runs.

## Contracts & pitfalls
- The host element *must* have `position: absolute` or `fixed` CSS applied for movement/resizing to function correctly.
- The `movableHandleId` input is required and must correspond to an existing child element ID.
- If `resizeHandleId` is omitted, the directive automatically creates a default handle, which relies on Font Awesome CSS being present.
- Dragging and resizing operations are managed via `requestAnimationFrame` within `onMouseMove` to prevent visual stuttering.
- The directive clamps movement to the viewport boundaries during dragging.

## Configuration
No configuration.
