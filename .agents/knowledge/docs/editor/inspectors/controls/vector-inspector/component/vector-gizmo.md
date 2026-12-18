# EditorVectorGizmoComponent (`src/editor/inspectors/controls/vector-inspector/component/vector-gizmo.ts`)

This component renders an interactive canvas gizmo allowing users to manipulate vector properties (X, Y, Z) via mouse interaction, supporting trackball rotation and roll/twist.

## Look here to
- How to change the sensitivity factor used during mouse movement tracking.
- Where to modify the visual appearance (colors, radii) of the gizmo drawn on the canvas.
- How to adjust the interaction zones (innerRadius vs outerRadius) for trackball vs roll modes.
- Where to hook into the value change event when X, Y, or Z is modified by the user.

## Not here
- The definition of the vector properties themselves; these are controlled via `@Input()` bindings.
- The logic for how the resulting values are consumed or applied to the main editor state.

## How it works
### Initialization Flow
1. `ngAfterViewInit` executes, obtaining the 2D rendering context (`this.ctx`) from the canvas element.
2. `drawGizmo` is called to render the initial state of the gizmo based on current `@Input()` values (x, y, z).

### Interaction Flow (Mouse Down)
1. `onMouseDown` is triggered on the canvas.
2. It calculates the distance (`dist`) of the click from the center.
3. If `dist` is within `innerRadius`, `dragMode` is set to `'trackball'`.
4. If `dist` is between `innerRadius` and `outerRadius`, `dragMode` is set to `'roll'`, and `initialAngle` and `initialZ` are captured.
5. `isDragging` is set to `true`, and `lastMouse` coordinates are recorded.

### Interaction Flow (Mouse Move)
1. `onMouseMove` is triggered globally if `isDragging` is true.
2. If `dragMode` is `'trackball'`, the change in mouse position (`dx`, `dy`) is used to emit updates for X and Y via `valueChange`.
3. If `dragMode` is `'roll'`, the change in angle from `initialAngle` is calculated, converted to degrees, and an update for Z is emitted via `valueChange`.

### Cleanup Flow
1. `onMouseUp` is triggered globally, setting `isDragging` to `false` and `dragMode` to `null`.

## Changing it
### Modifying Trackball Sensitivity
1. Locate `onMouseMove` method.
2. Change the `sensitivity` constant (currently `0.015`) within the `'trackball'` block to adjust how much X and Y change per pixel movement.

### Changing Roll Mode Behavior
1. Locate `onMouseMove` method.
2. Adjust the logic within the `'roll'` block, specifically how `angleDiff` is calculated or how the final degrees are derived, to alter Z manipulation.

## Contracts & pitfalls
- The component relies on the canvas element having a defined width and height set in its template (`width="80" height="80"`).
- `ngOnChanges` will redraw the gizmo whenever any of `x`, `y`, or `z` inputs change, even if the user is not currently interacting with the gizmo.
- The `valueChange` output emits `{ index: 0, value: X }` for X, `{ index: 1, value: Y }` for Y, and `{ index: 2, value: Z }` for Z. Consumers must know this indexing scheme.
- The roll mode calculation relies on the initial angle being correctly captured upon `onMouseDown` within the roll zone.

## Configuration
No configuration.
