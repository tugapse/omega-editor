# camera-focus.spec.ts (`src/editor/viewport/camera/camera-focus.spec.ts`)

This file contains unit tests for the `CameraFocus` logic, verifying how the focus position is calculated to center the origin and fit a specified size within the field of view.

## Look here to
- verify the calculation for centering the origin point within the view frustum
- test how the focus position adjusts when accommodating a specific size in the field of view
- check the behavior of `CameraFocus.pointDistance` with various input values, including NaN

## Not here
- The implementation details of `CameraFocus` itself (see [editor/viewport/camera/camera-focus.md](/editor/viewport/camera/camera-focus.md)).
- The definition of the `vec3` utility from `gl-matrix`.

## How it works
### Testing origin centering
1. Call `CameraFocus.position` with a specific position, view direction, size, and FOV.
2. Assert that the returned focus position `p` matches the expected centered coordinates.

### Testing size fitting
1. Call `CameraFocus.position` with zero position, a view direction, a specified size, and FOV.
2. Assert that the Z component of the returned focus position `p` is close to the expected value based on the size and FOV.
3. Repeat step 1 and 2 with a very small size to verify scaling behavior.

### Testing point distance
1. Call `CameraFocus.pointDistance` with various numeric inputs.
2. Assert the returned distance matches the expected value, noting specific fallback behavior for `NaN` input.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The test suite relies on the `CameraFocus` class correctly implementing the geometric calculations for view frustum fitting.
- The `CameraFocus.pointDistance` function has a specific, non-intuitive fallback behavior when given `NaN` input (it returns 20).

## Configuration
No configuration.
