# Viewport2DController (`src/editor/viewport/camera/viewport-2d-controller.ts`)

This file manages the transition and state synchronization between the 3D perspective camera view and the 2D orthographic view within the editor viewport.

## Look here to
- How to switch the editor camera between 3D perspective and 2D orthographic mode.
- How to save and restore the camera's 3D position and orientation when entering 2D view.
- How to calculate the 2D camera position required to frame a specific world point.
- How to adjust the camera's orthographic size based on a desired framing radius.

## Not here
- The definition of the `Camera` or `CameraType` used by the engine ([omega-game-engine]).
- The logic for the 3D camera behavior ([editor/scene-editor/editor-camera-behaviour.md]).
- The specific calculations for 2D viewport geometry ([./viewport-2d.ts]).

## How it works
### Entering 2D View
1. Check if `this._active` is true; if so, exit immediately.
2. Capture the current 3D `position` and `forward` from the camera.
3. Store this state in `this.pose3D`.
4. Calculate the pivot point using `Viewport2D.pivot` based on the captured state.
5. Set the camera's `orthoSize` using `Viewport2D.orthoSize` derived from the distance between the position and pivot.
6. Set `this._active` to true.
7. Call `this.setProjection(CameraType.ORTHOGRAPHIC)`.
8. Set the camera's position and forward direction using `this.place` based on the pivot and stand-off distance.

### Exiting 2D View
1. Check if `this._active` is false; if so, exit immediately.
2. Set `this._active` to false.
3. Call `this.setProjection(CameraType.PERSPECTIVE)`.
4. Retrieve the saved `pose` from `this.pose3D` and set `this.pose3D` to null.
5. If `pose` exists, restore the camera position and forward direction using `this.place`.

### Adapting View to a 3D Frame
1. Check if `this._active` is false; if so, return the input `position` and `forward` directly.
2. If active, save the input `position` and `forward` into `this.pose3D`.
3. Return a new `Pose3D` where the position is calculated using `Viewport2D.position` based on the pivot derived from the input, and the forward is fixed to `VIEW_2D_FORWARD`.

### Framing a Point in 2D
1. Check if a `radius` is provided; if so, set the camera's `orthoSize` using `Viewport2D.orthoSizeToFrame(radius)` and update the projection matrix.
2. Calculate and return the 2D camera world position using `Viewport2D.position` centered on the `target`, using the stand-off distance determined by `this.standOff(radius)`.

## Changing it
### Changing the 2D View Transition Logic
1. Modify the logic within `enter()` to alter how `this.pose3D` is initialized or how `this.place` is called upon entry.
2. Ensure that any changes to the required camera state are reflected in the `Camera` object passed into the constructor.
3. Verify that `Viewport2D.pivot` and `Viewport2D.orthoSize` calculations remain consistent with the new state requirements.

### Modifying how 2D View is Framed
1. Adjust the logic in `framePoint()` if the relationship between the target, radius, and resulting camera position needs modification.
2. If the camera's projection matrix update is conditional, ensure that `camera.updateProjectionMatrix()` is called correctly when `radius` is provided.
3. If the stand-off distance calculation needs to change, modify the `standOff()` method, which relies on `Viewport2D.standOff`.

## Contracts & pitfalls
- The `camera` function provided in the constructor must reliably return a mutable `Camera` instance whose `transform` properties (`worldPosition`, `forward`) are accurate at the time `enter()` is called.
- `this.pose3D` is only valid and relevant when `this._active` is true.
- The `standOff()` method relies on `camera.orthoSize` and `camera.aspectRatio` being correctly set on the camera instance before it is called, especially when `radius` is undefined.
- Changes to the expected behavior of `Viewport2D.pivot` or `Viewport2D.position` will break the coordinate system mapping between 3D and 2D views.

## Configuration
No configuration.
