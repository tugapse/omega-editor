# CurveEditor (`editor/shared/curve-editor/curve-editor.ts`)

This component is responsible for rendering and allowing interactive editing of a curve defined by a series of points, where the curve spans from x=0 to x=1.

## Look here to
- How to change the visual representation of the curve line or area.
- Where to implement logic for adding a new point via double-click.
- How to modify the constraints on point movement during dragging.
- How to handle the initial set of points provided to the editor.

## Not here
- The definition of `CurvePoint` is a type alias used throughout the component.
- The actual rendering logic for the SVG elements is in `curve-editor.html`.
- The implementation details of `CurveEditor.clamp01` and `CurveEditor.round` are static utility methods within this file.

## How it works
### Initializing and Displaying the Curve
1. The component receives initial points via `points()` input.
2. The `shown` computed signal determines the points to display, using `live()` if dragging is active, otherwise using `points()`.
3. The `line` computed signal generates the SVG path string based on the `shown()` points using `px` and `py` coordinate transformations.
4. The `area` computed signal defines the area path, using the start/end points and the `line()` path.

### Dragging a Point
1. A drag starts when `grab(index, e)` is called, setting `dragging` and initializing `live` to a copy of `points()`.
2. During movement, `move(e)` calculates the new curve coordinates using `at(e)`.
3. The logic enforces that the first (index 0) and last points remain fixed at x=0 and x=1, respectively, while intermediate points are constrained between their neighbors.
4. `live` is updated, and `changed.emit(next)` notifies listeners of the updated curve points.
5. Dragging ends when `release()` is called, resetting `dragging` and setting `live` to `null`.

### Adding a Point
1. `addAt(e)` is triggered on a mouse event.
2. It converts the pointer event coordinates to curve coordinates using `at(e)`.
3. If the x-coordinate is strictly between 0 and 1, a new point is created, appended to the existing points, and sorted by x-coordinate.
4. `changed.emit(next)` emits the new set of points.

### Removing a Point
1. `remove(index, e)` is triggered on a mouse event.
2. It checks that the point to remove is not the first or last point, and that there are more than two points.
3. If valid, the point is filtered out, and `changed.emit(pts.filter((_, k) => k !== index))` emits the resulting list.

## Changing it
### Modifying Coordinate Scaling
1. Update the constants `W`, `H`, or `PAD` at the top of the file.
2. Adjust the logic within `protected px(x: number)` and `protected py(y: number)` if the scaling relationship needs to change.

### Changing Point Addition Constraints
1. Modify the condition `if (x <= 0 || x >= 1) return;` inside `protected addAt(e: MouseEvent)` to change where new points can be added.
2. If the sorting logic needs adjustment, modify the comparator in `protected addAt(e: MouseEvent)`: `sort((a, b) => a[0] - b[0])`.

### Altering Drag Constraints
1. Change the boundary checks within `protected move(e: PointerEvent)`: `if (i === 0) x = 0; else if (i === pts.length - 1) x = 1;`.
2. Adjust the neighbor constraint: `else x = Math.min(Math.max(x, pts[i - 1][0] + 0.01), pts[i + 1][0] - 0.01);`.

## Contracts & pitfalls
- The first and last points must remain fixed at x=0 and x=1, respectively, as enforced by `protected move`.
- Point addition (`addAt`) will only succeed if the calculated x-coordinate is strictly between 0 and 1.
- Point removal (`remove`) will fail if the index is 0, the last index, or if the total number of points is 2 or less.
- The component relies on the `svg` element being available via `viewChild` before any interaction occurs.
- The `live` signal is used internally to track transient drag state; external components should only rely on the output from `changed`.

## Configuration
No configuration.
