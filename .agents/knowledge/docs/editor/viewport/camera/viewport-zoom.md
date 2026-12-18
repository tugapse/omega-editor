# ViewportZoom (`src/editor/viewport/camera/viewport-zoom.ts`)

This class manages the camera zoom behavior for the editor viewport, handling both mouse wheel input and frame-by-frame updates to smoothly adjust the camera's view based on the mouse position.

## Look here to
- How to implement a custom zoom behavior for the camera when using `CameraType.ORTHOGRAPHIC`?
- Where is the logic to determine the target point (`Aim`) under the mouse cursor?
- How to adjust the smoothing factor or gesture thresholds for wheel input?
- What controls the minimum size for an orthographic camera zoom?

## Not here
- The definition of `Camera` or `CameraType`: provided by `omega-game-engine`.
- The implementation of raycasting logic: found in `../scene-editor/raycast`.
- The depth information used for aiming: provided by `ViewDepth` (`./view-depth`).

## How it works
### Wheel Input Handling
1. The `wheel` method is called with a wheel event and mouse pixel coordinates.
2. It checks if the gesture time (`GESTURE_TIME`) or movement (`GESTURE_MOVE`) thresholds have been exceeded since the last wheel event; if so, the current aim is cleared (`this.aim = null`).
3. The `pending` notch count is adjusted based on the wheel event's `deltaY` and `deltaMode`.
4. The last wheel time (`this.lastWheel`) and current pixel position (`this.pixel`) are updated.

### Frame Update and Zoom Application
1. The `update` method is called every frame with the `Camera`, `elapsed` time, and `speed`.
2. If `this.pending` is zero, the method exits.
3. If `this.pending` is near zero, the actual notches applied are calculated using a smooth decay based on `SMOOTH_TIME`. Otherwise, the full `this.pending` value is used, modulated by the exponential decay factor.
4. `this.pending` is reduced by the calculated `notches`.
5. A `factor` is derived from `NOTCH_FACTOR` raised to the power of (`notches * speed`).
6. `camera.refreshMatrices()` is called.
7. If `camera.cameraType` is `CameraType.ORTHOGRAPHIC`, `zoomFlat` is called with the factor.
8. Otherwise, `approach` is called with the factor.

### Approaching a Target (Perspective Zoom)
1. The `approach` method ensures an `Aim` target exists, calling `aimAt` if necessary.
2. The step size is calculated as the maximum of the target distance or `NEAREST`, scaled by `(1 - factor)`.
3. The camera's world position is moved along the `aim.direction` by the calculated step amount.
4. `aim.distance` is reduced by the step amount.
5. If `aim.distance` drops to zero or below, the aim is cleared (`this.aim = null`).

### Orthographic Zoom (Flat Zoom)
1. The `zoomFlat` method calculates the ray origin before the zoom.
2. `camera.orthoSize` is scaled by the `factor`, clamped by `SMALLEST_ORTHO`.
3. `camera.refreshMatrices()` is called.
4. The camera's world position is adjusted by the difference between the ray origins before and after the size change, ensuring the point under the mouse remains stationary.

## Changing it
### Adjusting Zoom Smoothing
1. Modify `SMOOTH_TIME` constant to change how quickly the zoom settles after a wheel event.
2. If the transition feels too abrupt, consider adjusting `NOTCH_FACTOR` to change the rate of change per notch.

### Changing Gesture Sensitivity
1. Modify `GESTURE_TIME` to change the required inactivity period before the aim is cleared.
2. Modify `GESTURE_MOVE` to change the required pixel movement before the aim is cleared.

### Changing Orthographic Zoom Behavior
1. Modify `SMALLEST_ORTHO` to set a hard lower bound on the `camera.orthoSize`.
2. If the scaling logic in `zoomFlat` needs to be different, modify how `camera.orthoSize` is updated, ensuring `camera.refreshMatrices()` is still called.

## Contracts & pitfalls
- The `wheel` method relies on `event.deltaY` being present; if it is missing, the method returns early.
- The `update` method assumes that if `this.pending` is non-zero, the camera should be updated; if `this.pending` is very small (less than 0.005), the update applies a smoothed decay rather than a direct step.
- The `approach` method relies on `Raycast.screenPointToRay` and `this.depth.at` returning valid, non-zero distances for the calculation to proceed correctly.
- The `zoomFlat` method uses `vec3.sub(before, before, ...)` which appears to be a placeholder/error in the provided code; ensure the actual vector math correctly calculates the required slide offset.

## Configuration
No configuration.
