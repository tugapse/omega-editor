# RotateDrag (`src/editor/viewport/gizmos/drag/rotate-drag.ts`)

This file implements the logic for rotating an entity around a specified axis using a ring gizmo interaction in the viewport.

## Look here to
- How to calculate the local rotation axis for the `RotateDrag` instance.
- How the rotation angle is determined when snapping is active during a drag operation.
- What the `tangent` static method calculates to determine the initial drag direction.
- How the entity's local rotation is updated during the `moveTo` drag event.

## Not here
- The definition of `GizmoDrag` or its base functionality ([./gizmo-drag.md](/src/editor/viewport/gizmos/drag/gizmo-drag.md)).
- The specific geometry or axes definitions ([./gizmo-axes.md](/src/editor/viewport/gizmos/drag/gizmo-axes.md)).
- The screen point representation or view context ([./gizmo-view.md](/src/editor/viewport/gizmos/drag/gizmo-view.md)).

## How it works
### Initializing RotateDrag
1. The constructor is called with the target `Transform`, the `pressed` screen point, the `GizmoView`, the `TransformSpace`, and the `axis` index.
2. The initial rotation (`this.start`) is captured from the `transform.localRotationQuat`.
3. The world-space axis is calculated using `GizmoAxes.world` based on the entity's current state.
4. The world axis is transformed into the entity's local space using the inverse of the entity's world rotation (`toLocal`).
5. The initial drag direction (`this.direction`) is calculated by calling the static `RotateDrag.tangent` method.

### Updating Rotation during Drag
1. The `moveTo` method is called with the current `GizmoView` and `mouse` position.
2. The free rotation angle (`free`) is calculated using `this.halfViewports` based on the current mouse position and the initial `this.direction`.
3. The final angle (`angle`) is determined by calling `snap?.angle(free)` if a `GizmoSnap` is present, otherwise, it uses `free`.
4. A rotation quaternion (`turn`) is created using `quat.setAxisAngle` based on `this.localAxis` and the determined `angle`.
5. The new rotation is calculated by multiplying the starting rotation (`this.start`) by the `turn` quaternion.
6. The `transform`'s local rotation is set to the normalized result, and `transform.updateMatrices()` is called.

### Determining Tangent Direction
1. The static `tangent` method calculates the ring radius using `view.gizmoSize(center) * ROTATE_RING_RADIUS`.
2. It iterates `RING_POINTS` times, calculating a point (`point`) on the ring in world space.
3. For each ring point, it converts it to screen coordinates (`pixel`) using `view.toScreen(point)`.
4. It calculates a direction vector using `GizmoDrag.unit` based on the screen direction and `SHORTEST_TANGENT`.
5. A penalty is applied if the ring point is further from the camera than the center point (`FAR_SIDE_PENALTY`).
6. The point yielding the minimum distance (including penalty) to the `pressed` point is selected as the best direction.

## Changing it
### Adjusting the Ring Radius
1. Modify the constant `ROTATE_RING_RADIUS` at the top of the file.
2. If the change affects visual feel, also review `SHORTEST_TANGENT` to ensure the tangent calculation remains appropriate for the new radius.

### Changing Rotation Axis Calculation
1. Modify the constructor logic where `worldAxis` is derived using `GizmoAxes.world(transform, space, axis)`.
2. If the transformation logic needs to change, ensure the subsequent conversion to local space using `quat.invert(quat.create(), transform.worldRotationQuat)` remains valid for the new axis definition.

## Contracts & pitfalls
- The `localAxis` must be calculated correctly in the entity's local space to ensure rotation is independent of parent transforms.
- The `moveTo` method relies on `this.start` being the correct initial rotation state captured in the constructor.
- The `tangent` method assumes that the cross product calculation for `side` using `[0, 1, 0]` or `[1, 0, 0]` is sufficient for defining the ring plane relative to the axis.
- The `FAR_SIDE_PENALTY` is a hardcoded value that dictates how much the distance calculation favors points closer to the camera when determining the initial drag direction.

## Configuration
No configuration.
