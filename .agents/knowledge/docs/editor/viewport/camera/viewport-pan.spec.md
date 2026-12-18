# ViewportPan (`editor/viewport/camera/viewport-pan.spec.ts`)

This file contains unit tests for the `ViewportPan` class, verifying its behavior when panning a camera based on mouse input across different camera types and scenarios.

## Look here to
- verify the panning behavior of `ViewportPan` when dragging across different screen coordinates
- test how `ViewportPan` behaves when the mouse input stops or when the camera is static
- check the panning logic specifically for an ORTHOGRAPHIC camera setup
- confirm that `ViewportPan` prevents the camera from moving excessively when near the horizon

## Not here
- The implementation details of `ViewportPan` itself (check `editor/viewport/camera/viewport-pan.ts`).
- The definition or usage of `Camera` or `CanvasViewport` (check `omega-game-engine`).
- The logic for determining view depth (check `editor/viewport/camera/view-depth.ts`).

## How it works
### Testing panning with different camera scales
1. A camera is initialized using `cameraAt(y, z)` for various scaling factors (1, 10, 60).
2. A `ViewportPan` instance is created, initialized with a `ViewDepth` mock.
3. The initial screen position (`at`) of the camera's origin is calculated using `toScreen`.
4. The `pan.update` method is called multiple times with offset mouse coordinates.
5. The final screen position (`now`) is calculated, and assertions verify the resulting translation matches the expected offsets.

### Testing static camera behavior
1. A camera is initialized using `cameraAt(3, 4)`.
2. `pan.update` is called with initial and subsequent mouse coordinates.
3. `pan.end()` is called to finalize the pan state.
4. A final `pan.update` call confirms that the camera's world position remains unchanged from its initial state.

### Testing ORTHOGRAPHIC panning
1. A camera is initialized using `cameraAt(0, 30)` and explicitly set to `CameraType.ORTHOGRAPHIC` with `orthoSize = 7`.
2. The initial screen position (`from`) is calculated.
3. `pan.update` is called with two distinct mouse coordinates.
4. Assertions verify the resulting translation matches the expected movement on the 2D view.

### Testing horizon boundary condition
1. A camera is initialized using `cameraAt(2, 400)`.
2. `pan.update` is called twice with sequential mouse coordinates.
3. An assertion checks that the absolute world position of the camera remains small, indicating the pan was constrained near the horizon.

## Changing it
### Adjusting the panning sensitivity or limits
1. Modify the test data within the `it('keeps what was grabbed under the mouse, near and far', ...)` block to change the expected offsets or scaling factors.
2. If the underlying logic in `ViewportPan` needs modification, changes must be mirrored in the corresponding unit tests here to maintain correctness.

## Contracts & pitfalls
- The `ViewportPan` relies on the `Camera` object having correctly updated `viewMatrix` and `projectionMatrix` before `toScreen` is called.
- The test assumes that the `ViewDepth` passed to `ViewportPan` is functional, even though the tests use a mock (`new ViewDepth(() => null)`).
- The test `it('does not shoot away when it grabs the horizon', ...)` relies on the internal implementation of `ViewportPan` correctly clamping movement when near the horizon.

## Configuration
No configuration.
