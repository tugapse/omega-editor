# AreaFrame (`editor/terrain/relief/layers/area-frame.ts`)

This class calculates and manages the coordinate transformations between world metres and normalized relative coordinates (0 to 1) for a specific area within a terrain's relief.

## Look here to
- How to calculate the normalized proportions (`ShapeFrame`) of a terrain area.
- How to convert world coordinates (metres) to relative coordinates (u, v) within the area.
- How to convert relative coordinates (u, v) back to world metres within the area.
- What the `unit` value represents for scaling purposes.

## Not here
- The definition of `ReliefArea` itself (see `omega-game-engine`).
- The structure of `ShapeFrame` (see `./shape-weights`).

## How it works
### Initialization
1. The `AreaFrame` is instantiated with a `ReliefArea` object.
2. `width` is calculated as the difference between `area.x1` and `area.x0`, clamped to a minimum of $1e-6$.
3. `depth` is calculated as the difference between `area.z1` and `area.z0`, clamped to a minimum of $1e-6$.
4. `unit` is set to the maximum of `width` and `depth`.

### Coordinate Conversion (World to Relative)
1. `toU(x)`: Calculates the normalized U coordinate by subtracting `area.x0` from the input `x` and dividing by `width`.
2. `toV(z)`: Calculates the normalized V coordinate by subtracting `area.z0` from the input `z` and dividing by `depth`.

### Coordinate Conversion (Relative to World)
1. `toX(u)`: Calculates the world X coordinate by starting at `area.x0` and adding the normalized `u` multiplied by `width`.
2. `toZ(v)`: Calculates the world Z coordinate by starting at `area.z0` and adding the normalized `v` multiplied by `depth`.

## Changing it
### Adjusting the scaling factor (`unit`)
1. Modify the logic within the `constructor` to change how `unit` is derived from `width` and `depth`.
2. Verify that `proportions` calculation remains consistent with the new `unit` definition.

## Contracts & pitfalls
- The constructor assumes `ReliefArea` provides valid bounding box coordinates (`x0`, `x1`, `z0`, `z1`).
- The calculation for `width` and `depth` uses `Math.max(..., 1e-6)` to prevent division by zero in coordinate conversions.
- The `proportions` getter relies on `unit` being the maximum of the area's dimensions.

## Configuration
No configuration.
