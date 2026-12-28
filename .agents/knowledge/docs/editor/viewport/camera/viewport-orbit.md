# ViewportOrbit (`src/editor/viewport/camera/viewport-orbit.ts`)

This class manages the orbital camera control mechanism, allowing the editor camera to orbit around a specified focus point using mouse input for rotation and wheel input for zooming.

## Look here to
- How to programmatically set the camera's focus point and distance from the current view center.
- Where to implement logic for camera rotation based on mouse drag deltas.
- How to handle zoom adjustments triggered by mouse wheel events.
- Where to find the constants governing minimum distance, maximum pitch, and zoom sensitivity.

## Not here
- The definition of the `Camera` or `CanvasViewport` types, which are imported from `omega-game-engine`.
- The implementation details of vector and quaternion math, which rely on `gl-matrix`.

## How it works
### Focusing from Viewport Center
1. `focusFromCenter` is called, which first calls `camera.refreshMatrices()`.
2. It calculates the center point of the viewport using `CanvasViewport.rendererWidth` and `CanvasViewport.rendererHeight`.
3. It determines the distance by taking the maximum of `MIN_DISTANCE` and the depth value at the center point (`depth.at(camera, center)`).
4. It calculates the pivot point by scaling the camera's forward vector from its world position by the calculated distance.
5. It updates `this._distance` and calls `syncAngles` to align the internal yaw/pitch with the camera's current orientation.

### Setting a Specific Pivot
1. `setPivot` is called, which copies the provided `pivot` vector to `this._pivot`.
2. It calculates the distance `d` as either the provided optional distance or the distance between the camera's world position and the pivot.
3. It updates `this._distance` (clamped by `MIN_DISTANCE`) and calls `syncAngles` using the camera's current forward vector.

### Handling Zoom
1. `wheel` is called, which checks for `event.deltaY` and updates `this._pendingZoom` based on the event's delta and the appropriate `NOTCH_SIZE`.
2. `updateZoom` is called, which checks if `this._pendingZoom` is non-zero.
3. If non-zero, it calculates `notches` (applying smoothing if the notch is not near zero).
4. `this._pendingZoom` is reduced by `notches`.
5. The distance is adjusted by a factor derived from `NOTCH_FACTOR` raised to the power of `notches * speed`.
6. The final distance is clamped between `MIN_DISTANCE` and `maxDistance` (derived from `camera.farPlane`).
7. `applyPose(camera)` is called to update the camera's position and rotation.

### Handling Rotation
1. `updateRotation` is called with delta values. If movement is detected, `this._targetYaw` and `this._targetPitch` are updated based on input, clamped by `MAX_PITCH`.
2. It checks if the camera is idle (no movement) and if the target angles are within `SETTLE_EPSILON` of the current angles; if so, it returns early.
3. It calculates the interpolation factor `t` based on `dampening`.
4. It updates `this._currentYaw` and `this._currentPitch` using linear interpolation towards the target if the difference is significant, or snaps if within epsilon.
5. `applyPose(camera)` is called to update the camera's transform.

### Applying Pose
1. `applyPose` constructs yaw and pitch quaternions from the current angles.
2. It combines these into a final rotation quaternion.
3. It calculates the camera's forward vector by transforming the base vector (0, 0, 1) by the rotation.
4. The camera's world position is calculated by moving from the `_pivot` along the negative forward vector by the `_distance`.
5. The camera's transform is set using these calculated position and rotation values.

## Changing it
### Adjusting Zoom Sensitivity
1. Modify the `NOTCH_SIZE` array to change the pixel/page sensitivity of the wheel input.
2. If the zoom smoothing behavior needs modification, adjust `SMOOTH_TIME` in this file.
3. If the zoom factor applied per notch needs tuning, modify `NOTCH_FACTOR`.

### Changing Rotation Dampening/Settling
1. To change how quickly the camera settles when rotation stops, modify the `dampening` parameter passed to `updateRotation` or adjust the logic within `updateRotation` if damping is hardcoded elsewhere.
2. To change the precision required for snapping, modify `SETTLE_EPSILON`.

## Contracts & pitfalls
- `focusFromCenter` assumes `CanvasViewport.rendererWidth` and `CanvasViewport.rendererHeight` are correctly set for the current rendering context.
- `updateRotation` relies on the caller providing correct `elapsed` and `speed` values for smooth animation.
- The `_pivot` is mutable via `shiftPivot`, which modifies the orbit center in world space.
- `applyPose` assumes the camera's `transform` object has methods `setWorldPosition` and `worldRotationQuat` that accept the calculated values.

## Configuration
No configuration.
