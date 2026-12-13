# Viewport 2D (`src/editor/scene/viewport-2d.ts`)

This file defines mathematical utilities and constants necessary for calculating camera positions and view dimensions specifically for a 2D orthographic view looking down the Z-axis onto the XY plane.

## Look here to
- determine the correct camera position (`view2DPosition`) given a pivot point and desired standoff distance.
- calculate the required orthographic size (`orthoSizeFor`) based on a perspective field of view and viewing distance.
- find the appropriate pivot point (`viewPivot`) when the camera is not perfectly aligned with the XY plane.
- set the minimum orthographic size (`orthoSizeToFrame`) needed to encompass a given object radius.

## Not here
- Camera rendering logic or scene graph traversal: handled elsewhere.
- Global scene configuration or state management.

## How it works
### Calculating the Pivot Point
1. `viewPivot` takes a `position` and `forward` vector.
2. It normalizes `forward` to get `f`.
3. It checks if the Z component of `f` is significantly non-zero (`Math.abs(f[2]) > 1e-4`).
4. If true, it calculates a potential distance `t` based on the Z component of the position and `f[2]`.
5. If `t` is positive and within `MAX_PIVOT_DISTANCE`, `distance` is set to `t`; otherwise, it remains `DEFAULT_PIVOT_DISTANCE`.
6. The final pivot is calculated by scaling and adding `position` by `f` and the determined `distance`.

### Calculating Ortho Size from Field of View
1. `orthoSizeFor` takes `distance` and `fieldOfView`.
2. It converts `fieldOfView` from degrees to radians (`half`).
3. It calculates the size using `distance * Math.tan(half)`.
4. It ensures the result is at least `MIN_ORTHO_SIZE`.

### Determining Standoff Distance
1. `standOffFor` takes `depth` and `farPlane`.
2. It returns the maximum of `VIEW_2D_STAND_OFF` and the minimum of `depth * 1.1` and `farPlane / 2`.

### Setting 2D Camera Position
1. `view2DPosition` takes a `pivot` and an optional `standOff`.
2. It returns a new vector where the Z component is the pivot's Z plus the `standOff`.

### Framing an Object
1. `orthoSizeToFrame` takes a `radius`.
2. If `radius` is positive, it returns the maximum of `MIN_ORTHO_SIZE` and `radius * 1.2`; otherwise, it returns 5.

## Changing it
### Adjusting the default 2D camera standoff
1. Modify the `VIEW_2D_STAND_OFF` constant.
2. If the change affects how far content is clipped, review `standOffFor` to ensure the new default interacts correctly with `VIEW_2D_STAND_OFF`.

### Changing the pivot distance constraints
1. Modify `DEFAULT_PIVOT_DISTANCE` or `MAX_PIVOT_DISTANCE`.
2. If the pivot calculation logic needs to change, modify `viewPivot`.

## Contracts & pitfalls
- `viewPivot` assumes that if `Math.abs(f[2])` is very small, the camera is effectively looking along the XY plane, defaulting to `DEFAULT_PIVOT_DISTANCE`.
- `orthoSizeFor` relies on `fieldOfView` being positive; it defaults to 1 if less than 1.
- `standOffFor` ensures the standoff is never less than `VIEW_2D_STAND_OFF`.
- `orthoSizeToFrame` uses a fixed margin of 1.2x the radius for framing.

## Configuration
No configuration.
