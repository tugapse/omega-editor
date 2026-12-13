# EditorVectorGizmoComponent (`editor/components/inspector-components/vector-inspector/component/vector-gizmo.ts`)

This component renders an interactive canvas gizmo allowing users to manipulate X, Y, and Z values via mouse interaction.

## Look here to
- How to change the sensitivity factor used when dragging the trackball or roll gizmo.
- Where to modify the visual appearance (colors, radii) of the canvas gizmo elements.
- How to adjust the logic that determines if the mouse click initiates a 'trackball' or 'roll' interaction mode.
- Where to hook into the value change events emitted by the gizmo for external consumption.

## Not here
- The definition or usage of the `EditorVectorGizmoComponent` itself (handled by the component's selector).
- The logic for how the emitted `{ index: number, value: number }` is consumed or applied elsewhere.

## How it works
### Initialization and Drawing
1. `ngAfterViewInit` runs, obtaining the 2D rendering context (`ctx`) from the canvas element and immediately calls `drawGizmo()`.
2. `ngOnChanges` triggers `drawGizmo()` whenever input properties (`x`, `y`, `z`) change.
3. `drawGizmo()` clears the canvas, draws two concentric circles (outer and inner radii), and then draws a vertical line segment rotated by the current `this.z` value.

### Mouse Interaction Flow
1. `onMouseDown` determines the interaction mode ('trackball' or 'roll') based on the mouse click distance relative to the inner and outer radii of the canvas. If the click is outside the outer radius, no action is taken.
2. If interaction starts, `this.isDragging` is set to true, and `this.lastMouse` records the starting coordinates.
3. `onMouseMove` is triggered globally on the window while dragging:
    - If `dragMode` is 'trackball', it calculates changes in X and Y based on mouse movement delta and emits updates for index 0 (X) and index 1 (Y).
    - If `dragMode` is 'roll', it calculates the angular difference between the current mouse position and the initial angle, converts this difference to degrees, and emits an update for index 2 (Z).
4. `onMouseUp` sets `this.isDragging` and `this.dragMode` back to null, stopping tracking.

## Changing it
### Adjusting Drag Sensitivity
1. Modify the `sensitivity` constant within `onMouseMove` to change how much the X/Y or Z values change per pixel of mouse movement.

### Changing Gizmo Visuals
1. Modify the hardcoded color strings (e.g., `'#333'`, `'#ffaa00'`) or radius calculations within `drawGizmo()` to alter the appearance of the canvas elements.

## Contracts & pitfalls
- The component relies on the canvas element being available and having a 2D context initialized in `ngAfterViewInit`.
- Mouse events (`onMouseMove`, `onMouseUp`) are listened for on the `window`, meaning the component must manage its own dragging state (`isDragging`) correctly to prevent unintended global behavior.
- The `valueChange` emitter expects specific indices (0, 1, 2) corresponding to X, Y, and Z respectively.
- The Z rotation calculation in `drawGizmo` assumes the input `this.z` is in degrees, as it converts it using `Math.PI / 180`.

## Configuration
No configuration.
