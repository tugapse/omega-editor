# ViewportZoom (`editor/viewport/camera/viewport-zoom.spec.ts`)

This file contains unit tests verifying the functionality and behavior of the `ViewportZoom` class, specifically how it adjusts camera position and view parameters based on mouse wheel input.

## Look here to
- Verify the zoom behavior when moving near and far from the origin while keeping the point under the mouse fixed.
- Test if applying opposing zoom inputs (IN/OUT) returns the camera to its original position.
- Check if zooming in sufficiently causes the camera's vertical position to pass below the ground plane (y < 0).
- Determine the effect of the `speed` parameter on the zoom factor when using a specific input delta.
- Confirm that the point under the mouse remains fixed in the 2D view when using an Orthographic camera setup.

## Not here
- The actual implementation of `ViewportZoom` or `ViewDepth` logic ([./viewport-zoom.ts](/editor/viewport/camera/viewport-zoom.ts), [./view-depth.ts](/editor/viewport/camera/view-depth.ts)).
- The definition of `Camera` or `CanvasViewport` properties ([omega-game-engine]).

## How it works
### Testing zoom behavior
1. Initialize a `Camera` using `cameraAt(height)` for various starting heights.
2. Calculate the initial camera distance using `distance(camera)`.
3. Determine the screen coordinates (`at`) corresponding to a specific world point using `toScreen(camera, vec3.create())`.
4. Instantiate `ViewportZoom` using `zoomer()`.
5. Apply zoom input (`zoom.wheel(IN, at)`).
6. Run simulation steps using `settle(zoom, camera, fps)`.
7. Assert that the final distance is close to the expected factor (e.g., 0.85) times the initial distance, and the screen coordinates of the point remain unchanged.

### Testing zoom reversal
1. Initialize a `Camera` using `cameraAt(30)`.
2. Record the initial world position (`from`).
3. Determine the screen coordinates (`at`) for a point.
4. Instantiate `ViewportZoom`.
5. Apply a sequence of zoom inputs (e.g., IN, IN, IN, OUT, OUT, OUT) using `zoom.wheel(turn, at)`.
6. Run simulation steps using `settle(zoom, camera)`.
7. Assert that the final world position is very close to the initial position.

### Testing Orthographic zoom
1. Initialize a `Camera` with `CameraType.ORTHOGRAPHIC` and set its initial state.
2. Determine the screen coordinates (`at`) for a specific world point.
3. Instantiate `ViewportZoom`.
4. Apply zoom input (`zoom.wheel(IN, at)`).
5. Run simulation steps using `settle(zoom, camera)`.
6. Assert that the `orthoSize` of the camera has changed as expected, and the point remains fixed on screen.

## Changing it
### Modifying the zoom factor calculation
1. Locate the `it('goes the same part of the way near and far, to what is under the mouse', ...)` test block.
2. Adjust the expected factor in `expect(distance(camera) / before).toBeCloseTo(0.85, 3);` to reflect the desired new zoom ratio.
3. If the underlying logic in `ViewportZoom` needs changing, modify the corresponding method in `ViewportZoom` (not covered here).

### Adjusting simulation speed impact
1. Locate the `it('counts a notch the same in lines, and uses the speed', ...)` test block.
2. Change the `speed` parameter in `settle(zoom, camera, 60, 2);` to test different rate factors.
3. Update the expected factor in `expect(distance(camera) / before).toBeCloseTo(0.85 ** 2, 3);` if the speed parameter alters the effective zoom calculation.

## Contracts & pitfalls
- The `toScreen` function relies on fixed viewport dimensions (600x400) for its coordinate transformation, which are set globally via `CanvasViewport.rendererWidth` and `CanvasViewport.rendererHeight` during the test setup.
- The zoom behavior is highly dependent on the initial camera setup provided by `cameraAt(height)` and the specific input structure (`IN`/`OUT`).
- The test assumes that `ViewDepth` is initialized correctly, even if its callback is mocked to `() => null`.

## Configuration
No configuration.
