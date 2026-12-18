# Viewport2D (`src/editor/viewport/camera/viewport-2d.ts`)

This file defines constants and the `Viewport2D` class, which provides static methods for calculating camera parameters specific to a 2D view looking down the Z-axis onto the XY plane.

## Look here to
- How to calculate the pivot point for a 2D camera given its position and forward direction.
- What the required orthographic half-height is to frame a sphere of a specific radius.
- How to determine the correct stand-off distance based on content depth and far plane.
- How to calculate the camera's position relative to a pivot point and stand-off distance.

## Not here
- The definition of `vec3` or its operations: provided by `gl-matrix`.

## How it works
### Calculating Pivot Point
1. Normalize the `forward` vector to get `f`.
2. Check if the Z component of `f` (`f[2]`) is significantly non-zero (greater than $1e-4$).
3. If true, calculate a potential distance $t = -position[2] / f[2]$.
4. If $t$ is positive and less than or equal to `MAX_PIVOT_DISTANCE`, set `distance` to $t$. Otherwise, `distance` remains `DEFAULT_PIVOT_DISTANCE`.
5. Calculate and return the pivot point using `vec3.scaleAndAdd` with `position`, `f`, and the determined `distance`.

### Calculating Orthographic Size
1. Calculate the half-angle in radians: `half = (Math.max(fieldOfView, 1) * Math.PI) / 360`.
2. Calculate the size: `distance * Math.tan(half)`.
3. Return the maximum of this calculated size and `MIN_ORTHO_SIZE`.

### Calculating Stand-Off Distance
1. Calculate the minimum of two values: `depth * 1.1` and `farPlane / 2`.
2. Return the maximum of `VIEW_2D_STAND_OFF` and the result from step 1.

### Calculating Camera Position
1. Return a new vector where the X and Y coordinates match the `pivot` coordinates, and the Z coordinate is `pivot[2] + standOff`.

## Changing it
### Adjusting 2D Camera Defaults
1. Modify `VIEW_2D_STAND_OFF` to change the default distance the 2D camera stands in front of the pivot.
2. Modify `DEFAULT_PIVOT_DISTANCE` or `MAX_PIVOT_DISTANCE` to change pivot calculation behavior.

### Changing Ortho Framing Behavior
1. Modify `MIN_ORTHO_SIZE` to change the minimum allowed orthographic size.
2. Modify the scaling factor in `orthoSizeToFrame` (currently `1.2`) to change how sphere radii translate to framing size.

## Contracts & pitfalls
- The `pivot` calculation relies on the `forward` vector having a non-zero Z component to potentially override `DEFAULT_PIVOT_DISTANCE`.
- `orthoSize` uses `Math.max(fieldOfView, 1)` to ensure the field of view used in the calculation is at least 1 degree.
- `orthoSizeToFrame` returns a minimum size of 5 if the input `radius` is zero or negative.

## Configuration
No configuration.
