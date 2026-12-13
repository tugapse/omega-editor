# viewport-2d.spec.ts (`src/editor/scene/viewport-2d.spec.ts`)

This file contains unit tests verifying the mathematical helpers related to 2D viewport calculations, such as pivoting, standing off, and framing.

## Look here to
- verify how `viewPivot` behaves when the view reaches the z=0 plane
- check the calculation of the camera position using `view2DPosition`
- test the logic of `standOffFor` concerning content size limits
- confirm the behavior of `orthoSizeToFrame` for different input radii
- ensure `orthoSizeFor` correctly calculates perspective height based on view parameters

## Not here
- The implementation details of the viewport helpers themselves (these are tested here).
- The definition of `VIEW_2D_STAND_OFF` (it is used but not defined in this file).

## How it works
### Testing viewport 2D helpers
1. The test suite executes individual `it` blocks, each calling a specific viewport helper function (`viewPivot`, `orthoSizeFor`, `orthoSizeToFrame`, `view2DPosition`, `standOffFor`).
2. Assertions are made against the returned values using `expect` and `toBeCloseTo` to validate the mathematical correctness of the helper functions against expected outcomes.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The tests rely on the constants and functions imported from `./viewport-2d` behaving exactly as expected for the tests to pass.
- `viewPivot` has specific behavior depending on whether the view reaches z=0 or not.
- `standOffFor` has a hard limit (implied by the test case `expect(standOffFor(5000, 2000)).toBe(1000)`).

## Configuration
No configuration.
