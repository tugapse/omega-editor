# GizmoScale.spec.ts (`src/editor/viewport/gizmos/gizmo-scale.spec.ts`)

This file contains unit tests verifying the behavior of the `GizmoScale.onScreen` function, specifically how it calculates the necessary scale factor based on camera distance and field of view.

## Look here to
- verify the scaling factor calculation when the camera moves further away
- test the default scale factor when the camera or viewport dimensions are missing
- check the relationship between distance and apparent size on screen for `GizmoScale.onScreen`

## Not here
- The definition or implementation of `GizmoScale.onScreen` itself (see `src/editor/viewport/gizmos/gizmo-scale.ts`).
- The definition of `Camera` or `GIZMO_SCREEN_PIXELS` (see `./gizmos-behaviour`).

## How it works
### Testing scaling proportionality
1. Create a default `Camera` instance using the `camera()` helper function.
2. Calculate the scale factor (`near`) for a specific distance (10 units) using `GizmoScale.onScreen(c, [f[0] * 10, f[1] * 10, f[2] * 10], 1000)`.
3. Calculate the scale factor (`far`) for a greater distance (100 units) using `GizmoScale.onScreen(c, [f[0] * 100, f[1] * 100, f[2] * 100], 1000)`.
4. Assert that the ratio of `far` to `near` is close to 10, confirming proportional scaling.
5. Assert that the `near` scale factor matches the expected value derived from the FOV and screen pixels.

### Testing default scale factor
1. Call `GizmoScale.onScreen` passing `null` for the camera and a viewport size to assert the result is 1.
2. Call `GizmoScale.onScreen` passing a valid camera but a viewport width of 0 to assert the result is 1.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The test assumes `GIZMO_SCREEN_PIXELS` is correctly defined in `./gizmos-behaviour`.
- The test relies on the `Camera` object having a functional `transform.forward` property.
- The test asserts a specific relationship between FOV (90) and screen size (1000 px) for the near distance check.

## Configuration
No configuration.
