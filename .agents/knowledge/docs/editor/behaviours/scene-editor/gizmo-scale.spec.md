# gizmo-scale.spec.ts (editor/behaviours/scene-editor/gizmo-scale.spec.ts)

This file contains unit tests verifying the behavior of the `gizmoScreenScale` function, specifically how it scales gizmo sizes based on camera distance and viewport dimensions.

## Look here to
- verify the scaling factor calculation for `gizmoScreenScale` when distance changes
- test the edge case where no camera or viewport dimensions are provided to `gizmoScreenScale`
- confirm the relationship between field of view, distance, and screen size in `gizmoScreenScale`

## Not here
- The implementation details of `gizmoScreenScale` itself (it is tested here).
- The definition of `Camera` or `omega-game-engine` types.

## How it works
### Testing distance scaling
1. A `Camera` instance is created with a fixed field of view (90 degrees).
2. `gizmoScreenScale` is called twice: once with a small distance vector and once with a large distance vector.
3. The ratio of the resulting scales (`far / near`) is asserted to be close to 10, confirming distance dependency.
4. The scale calculated for the near distance is asserted against a value derived from the camera's field of view and the constant `GIZMO_SCREEN_PIXELS`.

### Testing null/zero inputs
1. `gizmoScreenScale` is called with `null` as the camera argument, asserting the result is 1.
2. `gizmoScreenScale` is called with a camera but a viewport width of 0, asserting the result is 1.

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- The test relies on `GIZMO_SCREEN_PIXELS` being correctly defined for the expected viewport size.
- The test assumes a specific relationship between FOV (90) and the expected screen size calculation.

## Configuration
No configuration.
