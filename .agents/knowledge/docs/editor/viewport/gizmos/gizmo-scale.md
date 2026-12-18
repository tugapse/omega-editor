# GizmoScale (`editor/viewport/gizmos/gizmo-scale.ts`)

This file provides a static method to calculate the necessary scaling factor for gizmos to appear at a fixed screen size, compensating for camera distance and projection type.

## Look here to
- How to calculate the correct scale factor for gizmos based on camera distance?
- What is the screen scale factor required for a 1-unit gizmo?
- How does the scaling factor change between ORTHOGRAPHIC and perspective cameras?
- Where is the constant `GIZMO_SCREEN_PIXELS` defined?

## Not here
- The definition of `Camera` or `CameraType`: found in `omega-game-engine`.
- The constant `GIZMO_SCREEN_PIXELS`: found in `./gizmos-behaviour`.

## How it works
### Calculating Scale Factor
1. Check if `camera` is null/undefined or `viewportHeight` is non-positive; if so, return 1.
2. Determine `worldHeight` based on `camera.cameraType`:
    a. If `CameraType.ORTHOGRAPHIC`, `worldHeight` is set to `camera.orthoSize * 2`.
    b. If perspective, calculate the depth along the view vector from the camera eye to the gizmo position. Then, `worldHeight` is calculated using `2 * Math.max(depth, camera.nearPlane) * Math.tan((camera.fieldOfView * Math.PI) / 360)`.
3. Return the final scale factor: `Math.max((worldHeight / viewportHeight) * GIZMO_SCREEN_PIXELS, 1e-4)`.

## Changing it
### Adjusting the base gizmo size
1. Modify the `GIZMO_SCREEN_PIXELS` constant in `./gizmos-behaviour`.
2. Re-evaluate the resulting scale factor in `GizmoScale.onScreen` to ensure visual consistency.

### Changing perspective camera scaling logic
1. Modify the depth calculation within `GizmoScale.onScreen` for the `else` block (perspective camera).
2. Verify that the resulting `worldHeight` correctly maps to screen space for the desired projection behavior.

## Contracts & pitfalls
- The calculation assumes `position` is an ArrayLike structure containing world coordinates.
- The function returns a minimum scale of `1e-4`, which acts as a floor for visibility.
- The perspective calculation relies on the camera's `transform.forward` vector being correctly oriented relative to the world position.

## Configuration
No configuration.
