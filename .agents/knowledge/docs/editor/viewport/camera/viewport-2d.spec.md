# viewport-2d.spec.ts (`editor/viewport/camera/viewport-2d.spec.ts`)

This file contains unit tests for the helper functions within `Viewport2D` related to 2D viewport calculations, such as pivot positioning, camera stand-off distances, and frame sizing.

## Look here to
- verify how `Viewport2D.pivot` handles the camera snapping to the z=0 plane
- check the logic for `Viewport2D.standOff` when content needs exceed defined limits
- confirm the calculation of the camera position offset using `Viewport2D.position`
- test the `Viewport2D.orthoSizeToFrame` calculation for framing a specific radius
- understand the relationship between `VIEW_2D_STAND_OFF` and camera positioning

## Not here
- The implementation details of `Viewport2D` itself (the actual logic being tested)
- The definition of `VIEW_2D_STAND_OFF` (though it is used in tests)

## How it works
### Testing pivot snapping
1. Call `Viewport2D.pivot` with a starting position and a target plane.
2. Assert the resulting pivot position matches the expected coordinates, specifically checking if the Z component is 0 when the view reaches it.

### Testing pivot distance maintenance
1. Call `Viewport2D.pivot` with a starting position and a target plane where the view does not reach z=0.
2. Assert the resulting pivot position maintains a fixed distance ahead of the starting point along the Z axis.

### Testing perspective height calculation
1. Call `Viewport2D.orthoSize` with specific field of view and distance parameters.
2. Assert the returned size is close to the expected value.

### Testing camera stand-off
1. Call `Viewport2D.position` with a base position.
2. Assert the returned position has the Z component increased by `VIEW_2D_STAND_OFF`.

### Testing stand-off distance logic
1. Call `Viewport2D.standOff` with content needs and a limit.
2. Assert the returned distance matches the expected value, respecting the limit or the content need.

### Testing framing size calculation
1. Call `Viewport2D.orthoSizeToFrame` with a radius.
2. Assert the returned size is close to the expected value, or matches a default if the radius is zero.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The tests rely on the constant `VIEW_2D_STAND_OFF` being correctly defined and accessible.
- `Viewport2D.pivot` behavior is dependent on the input coordinates relative to the z=0 plane.
- `Viewport2D.standOff` has a hard limit (2000 in one test case) that dictates when the stand-off caps.

## Configuration
No configuration.
