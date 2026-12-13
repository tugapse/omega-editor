# camera-focus.spec.ts (`editor/scene/camera-focus.spec.ts`)

This file contains unit tests verifying the mathematical behavior of the `focusPosition` and `focusPointDistance` functions related to camera focusing logic.

## Look here to
- verify the expected output of `focusPosition` when the focus point is at the origin.
- test how `focusPosition` scales the focus distance based on the field of view (FOV).
- check the specific distance calculations performed by `focusPointDistance` for various inputs.
- confirm the behavior of `focusPointDistance` when provided with non-standard inputs like `NaN`.

## Not here
- The implementation details of `focusPosition` or `focusPointDistance` themselves; these are tested here.
- The definition of `vec3` or its usage; this relies on `gl-matrix`.

## How it works
### Testing focusPosition behavior
1. Call `focusPosition` with specific input vectors and FOV (e.g., `vec3.fromValues(10, 0, 0)`, `vec3.fromValues(0, 0, -2)`, 0, 60).
2. Assert that the resulting position array matches the expected fixed value (`[10, 0, 8]`).
3. Call `focusPosition` with different inputs (e.g., `vec3.fromValues(0, 0, 0)`, `vec3.fromValues(0, 0, 1)`, 2, 60).
4. Assert that the Z component of the result is close to the expected value (e.g., `-8`).
5. Repeat step 3 with a very small size input (e.g., 0.01) and assert the Z component is close to the expected value (e.g., `-3`).

### Testing focusPointDistance behavior
1. Call `focusPointDistance` with a standard input (e.g., 30) and assert the returned value matches the input.
2. Call `focusPointDistance` with a specific input (e.g., 2) and assert the returned value is 8.
3. Call `focusPointDistance` with a large input (e.g., 500) and assert the returned value is 80.
4. Call `focusPointDistance` with `NaN` and assert the returned value is 20.

## Changing it
### Adjusting expected focus position outputs
1. Modify the input parameters passed to `focusPosition` within the `it` blocks.
2. Update the expected array or value in the corresponding `expect` call to reflect the new calculation result.

### Changing the distance scaling logic
1. Modify the input values (e.g., FOV or size) passed to `focusPosition` tests.
2. Recalculate the expected Z component based on the new parameters and update the `expect` assertion.

## Contracts & pitfalls
- The tests rely on the specific mathematical implementation of `focusPosition` and `focusPointDistance` from `./camera-focus`.
- The test for `focusPointDistance(NaN)` expects a specific fallback value of 20; changing this behavior requires updating the test expectation.

## Configuration
No configuration.
