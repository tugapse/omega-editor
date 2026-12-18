# TranslateDrag (`editor/viewport/gizmos/drag/translate-drag.ts`)

This class implements the logic for moving an entity along one or two axes (a plane) while constrained by the mouse position in the viewport.

## Look here to
- How to change the distance threshold for the shortest axis visualization (`SHORTEST_AXIS`).
- How to modify the position adjustment logic applied after dragging (`adjust` function).
- Where to find the logic for moving along a single axis versus a plane.
- How to change the initial state or coordinates used when starting a drag operation.

## Not here
- The definition of the transformation being moved: `Transform` is used from `omega-game-engine`.
- The specific axis definitions: `AxisIndex` and `GizmoAxes` are defined in `./gizmo-axes`.
- The handling of snapping: `GizmoSnap` is used for snapping positions.

## How it works
### Dragging along an axis or plane
1. The `TranslateDrag` is initialized with a `Transform`, the mouse press location (`ScreenPoint`), the current `GizmoView`, the working `TransformSpace`, the relevant `AxisIndex` array, and an optional `adjust` function.
2. The initial world position (`this.start`) and the mouse offset (`this.grab`) are calculated based on the press point.
3. In `moveTo`, the target screen point is calculated by subtracting the grab offset from the current mouse position.
4. The code checks if the drag is constrained to a plane (`this.axes.length > 1`) or a single axis (`this.axes.length === 1`) to determine the appropriate calculation (`onPlane` or `onAxis`).
5. If the drag is valid (`free` is true), a position is determined: either by the snap logic (`snap?.position(...)`) or by the calculated free position.
6. If no snap is active, the `adjust` function is called on the resulting position.
7. Finally, the entity's `Transform` is updated with the new world position, and its matrices are refreshed.

### Calculating position on a plane
1. `onPlane` calculates the normal vector using the cross product of the two axes provided.
2. It then calls `view.onPlane` using the target screen point, the starting world position, and the calculated normal to find the constrained world position.

### Calculating position on an axis
1. `onAxis` determines the direction vector along the specified axis, scaled by `SHORTEST_AXIS`.
2. It calculates the projection of the target screen point onto the axis line using the screen coordinates of the start point and the axis direction.
3. It converts this projected 2D screen point back into a 3D world position using `view.onLine`.

## Changing it
### Modifying the position adjustment behavior
1. Modify the `adjust` function passed into the `constructor` to implement new snapping or grid alignment logic.
2. Ensure the `adjust` function accepts a `vec3` position and returns the adjusted `vec3`.

### Changing the drag constraint geometry
1. Modify the `axes` array passed to the `constructor` to change whether the drag operates on a single axis or a plane.
2. If changing to a plane, ensure both axes are correctly defined for the transform space.

## Contracts & pitfalls
- The `axes` array must contain valid `AxisIndex` values corresponding to the `TransformSpace` being used.
- The `adjust` function is only called if `snap` is null in `moveTo`.
- The `onAxis` method relies on `view.toScreen` and `view.screenDirection` returning non-null values to proceed.
- The `SHORTEST_AXIS` constant dictates the visual length of the axis projection when calculating movement along a single axis.

## Configuration
No configuration.
