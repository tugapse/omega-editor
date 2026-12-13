# MovableDirective (`src/editor/directives/moveable.directive.ts`)

This directive applies drag and resize functionality to a host HTML element, allowing users to reposition and change the size of the element via designated child handles.

## Look here to
- How to ensure the host element has `position: absolute` or `fixed` for movement to work?
- Where to find the logic for automatically creating a default resize handle if `resizeHandleId` is missing?
- How to read the current `transform` (translateX/Y) of the host element upon initialization?
- How to modify the minimum size constraints during resizing?
- Where is the logic that prevents context menus when interacting with the handles?

## Not here
- The definition of the `randomId` function: found in [app/random-id.md](/app/random-id.md).
- The specific CSS classes used for styling the default resize handle: these are applied via `renderer.addClass` but are not defined here.

## How it works
### Initialization Flow
1. `ngOnInit` executes: It queries for the drag handle using `movableHandleId`.
2. It checks for `resizeHandleId`; if not found or if the element is missing and `showResize` is true, it programmatically creates a default resize handle element, styles it, and appends it to the host element.
3. It checks for `initialX` or `initialY` inputs; if present, it sets the initial transform and returns early.
4. If no initial inputs are provided, it reads the current `transform` style from the host element's computed style to set the initial `translateX` and `translateY` signals.

### Dragging Flow
1. `onMouseDown` (on host element) is triggered: It checks if the click target is the drag handle.
2. If it is the drag handle, `isDragging` is set to true, and start coordinates are recorded.
3. `onMouseMove` (on document) is triggered: If `isDragging` is true, it calculates the new position based on mouse movement relative to the start drag point.
4. It clamps the calculated position within the viewport boundaries (0 to `viewportWidth - hostElementWidth`).
5. The host element's `transform` is updated using `requestAnimationFrame` for smooth rendering.
6. `onMouseUp` (on document) is triggered: If dragging was active, `isDragging` is set to false, and the cursor is reset.

### Resizing Flow
1. `onMouseDown` (on host element) is triggered: It checks if the click target is the resize handle.
2. If it is the resize handle, `isResizing` is set to true, and the initial width/height/mouse coordinates are recorded.
3. `onMouseMove` (on document) is triggered: If `isResizing` is true, it calculates the new width/height based on mouse movement relative to the start resize point.
4. It enforces minimum width (150px) and minimum height (100px) constraints.
5. The host element's `width` and `height` styles are updated.
6. `onMouseUp` (on document) is triggered: If resizing was active, `isResizing` is set to false, and the cursor is reset.

## Changing it
### Changing the minimum size constraints during resizing
1. Modify the `minWidth` and `minHeight` constants inside the `onMouseMove` method when `isResizing()` is true.
2. If the minimum size logic needs to be dynamic, consider moving the constraint values into an `@Input()` property and updating the logic in `onMouseMove`.

### Altering the default resize handle appearance
1. Locate the block within `ngOnInit` where `newResizeHandle` is created.
2. Modify the `renderer.setStyle` calls to change dimensions, colors, or positioning.
3. If changing the icon, modify the classes added to the `iconElement` (e.g., `fa-solid`, `fa-sort`).

## Contracts & pitfalls
- The host element *must* have `position: absolute` or `fixed` CSS applied for the transform logic to function correctly.
- The `movableHandleId` input is required; failure to provide it will result in the drag handle not being found.
- The directive relies on `window.innerWidth` and `window.innerHeight` being available during `ngOnInit` for initial state calculation.
- The `onMouseMove` logic relies on `requestAnimationFrame` being available in the environment.
- The default resize handle creation relies on `randomId()` from [app/random-id.ts](/app/random-id.md) if the host element lacks an ID.

## Configuration
No configuration.
