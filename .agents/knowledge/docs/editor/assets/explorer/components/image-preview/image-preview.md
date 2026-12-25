# ImagePreview (`editor/assets/explorer/components/image-preview/image-preview.ts`)

This component renders an image, allowing users to view it at various zoom levels, pan, and switch between fitted and actual size within a designated container.

## Look here to
- How to trigger the image preview to close via keyboard shortcut?
- Where is the logic for zooming around the mouse pointer during a wheel event?
- How to force the image to display at its actual pixel dimensions?
- What triggers the component to recalculate its view when the container size changes?
- How to handle the initial image loading to set its natural dimensions?

## Not here
- The definition of `ImageView` or `Size`: found in `./image-view`.
- The internationalization translation map: provided by `../../../../../i18n/i18n`.

## How it works
### Image Loading Flow
1. The component receives `name` and `url` inputs.
2. When the image loads, the `onLoad` method is called, which reads the `naturalWidth` and `naturalHeight` from the loaded `HTMLImageElement` and sets the internal `size` signal.
3. Upon successful load, `fit()` is called, which uses `ImageViews.fit` to set the initial `view` based on the image size and the component's current bounding box size (`boxSize()`).

### Zooming Flow
1. Zooming via mouse wheel triggers `onWheel`.
2. `onWheel` calculates the zoom factor using `ImageViews.wheel` based on the event delta and the point under the cursor (`pointIn`).
3. The `view` signal is updated using `ImageViews.zoomAt` to apply the new scale while keeping the zoom centered at the cursor position.

### Panning Flow
1. A left mouse click initiates panning via `onPointerDown`, storing the initial pointer coordinates in `drag`.
2. `onPointerMove` checks if dragging is active; if so, it updates the `view` using `ImageViews.pan` relative to the initial drag offset.
3. `onPointerUp` resets the drag state.

### Keyboard Control Flow
1. The `onKey` host listener intercepts global key presses.
2. It checks if the key is one of `Escape`, `+`, `=`, `-`, `0`, or `1`.
3. If `Escape` is pressed, `closed.emit()` is called.
4. If `0` is pressed, `fit()` is called to reset the view to fit the container.
5. If `1` is pressed, `actualSize()` is called to set the view to the image's full size.

## Changing it
### Adjusting Zoom Behavior
1. Modify the logic inside `onWheel` to change how `event.deltaY` is interpreted for scaling.
2. If changing the zoom calculation, ensure the reference point calculation in `pointIn` remains correct relative to the component's bounds.

### Implementing a New Keyboard Shortcut
1. Add a new key mapping (e.g., 'r' for reset) to the `act` object within `onKey`.
2. Define a corresponding handler function that calls the appropriate view manipulation method (e.g., `this.view.set(...)`).
3. Ensure the new handler calls `event.preventDefault()` and `event.stopPropagation()` to prevent interference.

## Contracts & pitfalls
- The component relies on the `box` element being present and having its dimensions available via `boxSize()` for all view calculations.
- `onLoad` must successfully execute to populate the `size` signal; if the image fails to load, subsequent view manipulations will fail or default to null.
- The `onDoubleClick` logic relies on a precise comparison (`Math.abs(scale - fitted.scale) < 1e-6`) to decide between fitting and actual sizing; this tolerance might need adjustment.
- Panning and zooming calculations assume the component's bounding box (`boxSize()`) is stable during the interaction.

## Configuration
No configuration.
