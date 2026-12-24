# TranslateDrag (`src/editor/viewport/gizmos/drag/translate-drag.ts`)

This file implements the `TranslateDrag` class, which handles moving an entity's transform along a specified axis or plane while constrained by the mouse position in the viewport.

## Look here to
- how to move an entity along a specific axis or plane using mouse input
- where to find the logic for constraining movement to a plane or a single axis
- how to hook custom position adjustments or placement logic into the drag operation
- what the `grab` offset is used for when translating an entity

## Not here
- the definition of `Transform` or `GizmoView` (see `omega-game-engine` or related gizmo files)
- the implementation details of `GizmoDrag` (see `./gizmo-drag.md`)
- the definition of `TransformSpace` (see `../../scene-editor/transform-space.enum.md`)

## How it works
### Dragging along an axis or plane
1. The `TranslateDrag` is initialized, calculating the starting world position (`this.start`) and the screen-space offset (`this.grab`) from the initial mouse press.
2. The `moveTo` method is called with the current mouse position.
3. It determines the target screen coordinates by subtracting the `this.grab` offset from the current mouse position.
4. It calls either `this.onPlane` (if multiple axes are provided) or `this.onAxis` (if only one axis is provided) to calculate the constrained 3D position (`free`).
5. If `free` is null (meaning the mouse is outside the valid movement area), the drag stops, and the entity remains unchanged.
6. If a `GizmoSnap` is provided, the position is passed through `snap?.position()`; otherwise, `this.adjust(position)` is called.
7. If `this.place(position)` returns true, the drag operation is halted early.
8. Otherwise, the entity's `transform.setWorldPosition` is updated with the calculated position, and `this.transform.updateMatrices()` is called.

### Calculating movement on a plane
1. `onPlane` calculates the normal vector using the cross product of the two provided axes.
2. It then calls `view.onPlane` using the target screen point, the entity's start position, and the calculated normal to find the constrained world position.

### Calculating movement along an axis
1. `onAxis` first checks if the view can project the start position to screen space (`origin`) and if a valid screen direction can be derived.
2. It calculates how far the target screen point is along the axis direction using a projection formula (`along`).
3. It converts this scalar distance back into a pixel coordinate (`pixel`) along the axis.
4. Finally, it calls `view.onLine` using this calculated pixel point, the entity's start position, and the axis to find the constrained world position.

## Changing it
### Modifying the plane constraint logic
1. Modify the `onPlane` method to change how the normal vector is calculated (e.g., using a different combination of axes).
2. Ensure that the `TransformSpace` used during construction aligns with the expected geometry for the plane calculation.

### Changing the axis projection behavior
1. Adjust the `SHORTEST_AXIS` constant if the visual constraint needs to change.
2. Modify the calculation within `onAxis` if the projection from screen space to world space needs to use a different geometric interpretation than the current projection.

## Contracts & pitfalls
- The `adjust` and `place` callbacks must be idempotent or handle state changes correctly, as they are called during the active drag loop.
- If `view.toScreen(this.start)` returns null during construction, the `grab` calculation relies on the `pressed` point, which might lead to unexpected initial offsets.
- The `onAxis` method assumes that if `view.toScreen` or `GizmoDrag.unit` returns null, the movement should be aborted for that axis.
- The `moveTo` method relies on `snap` being present to override the `adjust` function; if `snap` is null, `this.adjust` is called directly.

## Configuration
No configuration.
