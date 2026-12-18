# TerrainGizmoSpace (`editor/terrain/tools/terrain-gizmo-space.ts`)

This class calculates and stores the spatial properties (area and frame) of a terrain, providing a method to convert relative coordinates to world space points on the terrain's surface.

## Look here to
- How to calculate the world space coordinates from relative U/V inputs for a terrain.
- Where the `ReliefArea` and `ShapeFrame` properties are initialized for a `TerrainBehaviour`.
- How the terrain's height is incorporated when calculating a ground point in world space.

## Not here
- The definition of `ReliefArea` or `ShapeFrame` structures ([editor/terrain/relief/layers/shape-weights.md](/editor/terrain/relief/layers/shape-weights.md)).
- The implementation details of `TerrainBehaviour` or `Heightmaps` ([omega-game-engine]).
- The matrix transformation logic used in `vec3.transformMat4`.

## How it works
### Initializing TerrainGizmoSpace
1. A `TerrainGizmoSpace` instance is created, taking a `TerrainBehaviour` as input.
2. `this.area` is set by calling `Heightmaps.areaOf(terrain.grid)` to determine the terrain's bounding area.
3. The frame dimensions (`this.frame`) are calculated based on the width and depth of the area, normalized by the maximum dimension to create a unit-less frame.

### Calculating Ground Point
1. The `groundPoint(u, v, out)` method takes relative coordinates `u` (x) and `v` (z).
2. It calculates the world-space X and Z coordinates using the terrain's area bounds and the relative inputs.
3. The height is determined by calling `terrain.grid.heightAt(x, z)`, defaulting to 0 if null.
4. A `vec3` is constructed with (X, Height + 0.5, Z).
5. This point is transformed into world space using `terrain.transform.modelMatrix` and returned.

## Changing it
### Adjusting Ground Point Height Offset
1. Modify the `+ 0.5` offset within the `groundPoint` method.
2. Ensure that any consuming code expecting the height calculation remains compatible with the new offset.

## Contracts & pitfalls
- The `groundPoint` method assumes `terrain.grid.heightAt(x, z)` returns a valid number or null; the fallback is 0.
- The calculation of `this.frame` relies on `Math.max(w, d, 1e-6)` to prevent division by zero, setting a minimum scale factor.
- The returned point is always transformed by `terrain.transform.modelMatrix`, meaning the output is always in world space relative to the terrain's transformation.

## Configuration
No configuration.
