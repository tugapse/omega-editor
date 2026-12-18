# GizmoSnap (`src/editor/viewport/gizmos/drag/gizmo-snap.ts`)

This file defines the logic for snapping gizmo drag operations (position, rotation, and scale) to predefined grid steps when the Ctrl key is held.

## Look here to
- How to adjust the grid size for position snapping (`move` in `SnapSettings`).
- Where to define the minimum and maximum bounds for snapping values (`SNAP_LIMITS`).
- How to apply snapping logic to a drag movement to find the nearest grid point (`position` method).
- How to change the rotation step size used during a drag operation.

## Not here
- The definition of the underlying 3D vector math operations (uses `gl-matrix`).
- The overall state management of the gizmo interaction (this class only handles the snapping calculation).

## How it works
### Creating a GizmoSnap instance
1. An instance of `GizmoSnap` is created, requiring a `Readonly<SnapSettings>` object defining the desired step sizes.

### Cleaning Snap Settings
1. `GizmoSnap.clean` is called to process input settings, which can be partial or null/undefined.
2. For each setting (`move`, `rotate`, `scale`), a value is read: if the input is not a finite number, `DEFAULT_SNAP` is used.
3. If a value is present, it is clamped between `SNAP_LIMITS[key].min` and `SNAP_LIMITS[key].max`.
4. The resulting, validated `SnapSettings` object is returned.

### Calculating Snapped Position
1. The difference vector (`moved`) between the target `position` and the `start` position is calculated using `vec3.sub`.
2. The result starts as a clone of the `start` position.
3. For each provided `axis`:
    a. It checks if the axis is aligned with the world grid using `ALIGNED` constant.
    b. The starting projection (`from`) onto the axis is calculated (either via `vec3.dot(start, axis)` or 0 if not aligned).
    c. The target projection is calculated by adding the projected movement (`vec3.dot(moved, axis)`) to `from`.
    d. This target projection is rounded to the nearest step using `GizmoSnap.round` based on `this.steps.move`.
    e. The result position is updated by scaling and adding the difference between the rounded target and the original start projection along the axis.

### Calculating Snapped Angle
1. The input `radians` is passed to `GizmoSnap.round`, using a step derived from `this.steps.rotate` converted to radians (`(this.steps.rotate * Math.PI) / 180`).

### Calculating Snapped Factor
1. The input `factor` is adjusted by subtracting 1 because the starting size is considered step 1.
2. The adjusted factor is rounded using `GizmoSnap.round` based on the scale step (`this.steps.scale / 100`).
3. The result is snapped back to be at least 1, ensuring it is not near zero.

## Changing it
### Adjusting the default snapping behavior
1. Modify the `DEFAULT_SNAP` constant to change the default values for `move`, `rotate`, or `scale`.
2. If the change affects how inputs are validated, review `GizmoSnap.clean` to ensure new defaults are handled correctly.

### Changing snapping limits
1. Modify the `SNAP_LIMITS` constant to enforce new minimum or maximum bounds for any snapping dimension.
2. If limits are tightened, ensure `GizmoSnap.clean` correctly handles the clamping logic.

## Contracts & pitfalls
- The `position` method assumes that the provided `axes` array contains unit vectors defining the movement directions.
- The `position` method relies on the `ALIGNED` constant (0.9999) to determine if an axis should be treated as world-aligned; changing this affects grid alignment detection.
- The `factor` calculation assumes that the initial state corresponds to a factor of 1, which is hardcoded in the logic (`factor - 1`).
- The `GizmoSnap.round` helper uses standard `Math.round`, which is deterministic but sensitive to floating-point precision.

## Configuration
No configuration.
