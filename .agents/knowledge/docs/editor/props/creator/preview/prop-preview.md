# PropPreview (`editor/props/creator/preview/prop-preview.ts`)

This component renders a preview of a baked mesh using WebGL, allowing users to interactively rotate and zoom the model on a canvas element.

## Look here to
- How to pass a `BakedMesh` to the preview component
- How to update the texture or normal map displayed in the preview
- What inputs control the rendering behavior like `aoOnly` or `alphaCutoff`
- How to trigger a redraw when inputs change
- Where the canvas interaction handlers (`onDown`, `onMove`, `onWheel`) are defined

## Not here
- The definition of `BakedMesh`: found in [editor/props/format/prop-vertices.md](/editor/props/format/prop-vertices.md).
- The implementation details of the rendering logic: handled by `PropPreviewRenderer`.
- The translation utility `tr`: imported from `../prop-creator.utils`.

## How it works
### Initialization and Setup
1. The component initializes by creating a `PropPreviewRenderer` instance within `ngAfterViewInit` using the canvas element.
2. It sets up a `ResizeObserver` to call `redraw()` whenever the canvas size changes.
3. Initial mesh, texture, normal, AO, and cutoff values are applied to the renderer upon successful initialization.
4. The component subscribes to input changes via `effect` blocks, which trigger `redraw()` when `mesh`, `texture`, `normal`, `aoOnly`, or `alphaCutoff` change.

### Rendering Loop
1. The `redraw()` method is called to initiate rendering.
2. If a renderer exists and no frame is currently pending (`this.frame` is 0), it schedules a frame using `requestAnimationFrame`.
3. Inside the animation frame callback, `this.frame` is reset to 0, and `this.renderer?.draw(this.view)` is called to render the scene using the current view state.

### User Interaction Flow
1. `onDown` captures the pointer ID and records the starting coordinates, setting the drag state.
2. `onMove` checks if a drag is active; if so, it updates the `yaw` and `pitch` of `this.view` based on pointer movement and calls `redraw()`.
3. `onUp` clears the drag state if the pointer ID matches the active drag.
4. `onWheel` prevents default behavior, updates `this.view.distance` based on the scroll delta, and calls `redraw()`.

## Changing it
### Modifying Camera Behavior (Zoom/Rotation)
1. Update the logic within `onMove` to change how `yaw` and `pitch` are calculated based on pointer movement.
2. Adjust the clamping values (e.g., `-0.2` to `1.45`) in `onMove` to change the allowed rotation limits.
3. Modify the distance scaling factor in `onWheel` to change zoom sensitivity.

### Changing Input Dependencies
1. To react to a new input property, add a new `input<T>()` declaration to the class.
2. Add a corresponding `effect` block that checks for changes in the new input and calls `this.redraw()`.
3. If the new input requires immediate setup, call the necessary setter on `this.renderer` within `ngAfterViewInit`.

## Contracts & pitfalls
- The component relies on `PropPreviewRenderer` successfully initializing; failure sets `failed()` to true, displaying an error message.
- The rendering loop relies on `requestAnimationFrame` being available and correctly managed via `this.frame` and `ngOnDestroy`.
- View state (`this.view`) is modified directly by interaction handlers; external components must not modify it outside of these handlers.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning external changes to inputs must trigger a redraw via the `effect` system or by explicitly calling `redraw()`.

## Configuration
No configuration.
