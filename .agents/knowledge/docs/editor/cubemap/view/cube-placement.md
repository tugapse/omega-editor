# Cube Placement View (`src/editor/cubemap/view/cube-placement.ts`)

This file calculates the necessary CSS 3D transformations for positioning and orienting the sides of a cube based on cubemap side data and viewing angles.

## Look here to
- How do I calculate the CSS transform to place a specific side of the cube?
- What is the `CubeLook` structure used for defining viewing angles?
- How can I determine the viewing direction vector from a `CubeLook`?
- How do I derive the `CubeLook` required to center a specific cube side in the view?

## Not here
- The definition of `CubemapSideInfo` itself is located in `omega-game-engine`.

## How it works
### Calculating side placement transform
1. `sideTransform` takes a `CubemapSideInfo` and a `size`.
2. It calculates coordinates `x`, `y`, and `out` by applying the `onPage` transformation to vectors from the side info.
3. It computes the cross product `z` using components from `x` and `y`.
4. It constructs and returns a `matrix3d` CSS transform string using these calculated vectors and the provided `size`.

### Calculating view rotation
1. `lookTransform` takes a `CubeLook` and a `perspective`.
2. It returns a CSS transform string combining `translateZ`, `rotateX`, and `rotateY` based on the input look angles.

### Determining view direction
1. `lookDirection` converts `look.yaw` and `look.pitch` from degrees to radians.
2. It calculates and returns a 3D vector representing the viewing direction using trigonometric functions.

### Deriving look from side
1. `lookAtSide` takes a `CubemapSideInfo`.
2. It extracts the forward vector `[x, y, z]` from the side info.
3. It calculates the `yaw` using `Math.atan2(x, -z)` and the `pitch` based on `y` to return a `CubeLook`.

## Changing it
### Adjusting coordinate system mapping
1. Modify the `onPage` helper function to change how world coordinates map to page coordinates.
2. Update any call sites using `onPage` to reflect the new coordinate system assumptions.

### Modifying rotation application
1. Change the formula within `lookTransform` to alter how `pitch` and `yaw` affect the final CSS transform.
2. Ensure any consuming code that relies on the output format of `lookTransform` is updated.

## Contracts & pitfalls
- `sideTransform` assumes the input vectors in `CubemapSideInfo` are non-null when accessed via `[]!`.
- `lookAtSide` assumes that the `y` component of the side's forward vector determines the pitch (a value of 0 or non-zero).
- The `onPage` function specifically inverts the Y-axis (`-v[1]! + 0`) when mapping world coordinates to page coordinates.

## Configuration
No configuration.
