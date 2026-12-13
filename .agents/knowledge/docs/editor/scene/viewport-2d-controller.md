# Viewport2DController (`src/editor/scene/viewport-2d-controller.ts`)

This class manages the transition between a 3D perspective view and a fixed 2D orthographic view within the editor, controlling the camera state and positioning.

## Look here to
- How to switch the editor camera to the 2D orthographic view (`enter`).
- How to restore the camera to its previous 3D state (`exit`).
- How to calculate the 2D camera position required to frame a specific 3D point (`framePoint`).
- How to adapt an existing 3D view into a 2D view context (`adaptView`).

## Not here
- The definition of the 3D camera state (`Pose3D`) is local to this file.
- The actual camera object manipulation is done via the provided `camera` function argument.
- The behavior of the camera when locked in 2D is managed by `EditorCameraBehaviour` ([../behaviours/scene-editor/editor-camera-behaviour.md]).

## How it works
### Entering 2D View
1. Check if `_active` is true; if so, exit immediately.
2. Capture the current 3D `position` and `forward` from the camera.
3. Store this as `pose3D`.
4. Calculate the `pivot` point using `viewPivot`.
5. Set `camera.orthoSize` using `orthoSizeFor` based on distance and FOV.
6. Set `_active` to true.
7. Call `setProjection(CameraType.ORTHOGRAPHIC)`.
8. Call `place` using `view2DPosition` and `VIEW_2D_FORWARD`.

### Exiting 2D View
1. Check if `_active` is false; if so, exit immediately.
2. Set `_active` to false.
3. Call `setProjection(CameraType.PERSPECTIVE)`.
4. Retrieve `pose3D` and set `pose3D` to null.
5. If `pose` exists, call `place` with `pose.position` and `pose.forward`.

### Adapting a View
1. Check if `_active` is false; if so, return the input pose immediately.
2. Store the input `position` and `forward` into `this.pose3D`.
3. Calculate the 2D position using `view2DPosition` based on the pivot derived from the input pose and `this.standOff()`.
4. Return the resulting `Pose3D`.

### Framing a Point
1. Check if `radius` is provided; if so, set `camera.orthoSize` using `orthoSizeToFrame(radius)` and update the projection matrix.
2. Calculate the 2D position using `view2DPosition` based on the target and `this.standOff(radius)`.
3. Return the calculated 2D position.

## Changing it
### Changing the default distance when framing a point
1. Modify the logic within `standOff` to use a different default value instead of relying on `camera.orthoSize * Math.max(1, camera.aspectRatio)`.
2. Ensure the new default value is consistent with how `orthoSizeFor` calculates the initial size in `enter()`.

### Modifying the transition logic between 3D and 2D
1. Adjust the conditions in `enter()` or `exit()` if the state transition should be conditional on other factors besides `this._active`.
2. Update the call to `setProjection` if the required `CameraType` changes.

## Contracts & pitfalls
- The `camera` function provided in the constructor must return a valid `Camera` instance that supports `transform.worldPosition`, `transform.forward`, and `updateProjectionMatrix`.
- The `place` function must correctly interpret the `vec3` position and `vec3` forward vector provided by this controller.
- When calling `enter()`, the camera's initial state (position/forward) is captured and must be valid for later restoration via `exit()`.
- The `standOff` calculation relies on `camera.farPlane` being correctly configured on the camera object.

## Configuration
No configuration.
