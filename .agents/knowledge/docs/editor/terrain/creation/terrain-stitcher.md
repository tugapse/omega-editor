# TerrainStitcher (`src/editor/terrain/creation/terrain-stitcher.ts`)

This file provides static methods to modify a terrain's height data by blending its ground height with neighboring terrains at shared edges.

## Look here to
- determine the maximum blending distance used when stitching terrains
- implement the height blending logic between a terrain and its neighbors
- check if height modifications occurred during the stitching process
- find the calculation for the blending distance based on terrain size

## Not here
- Terrain placement boundaries: handled by [TerrainPlacement](/src/editor/terrain/creation/terrain-placement.md).
- Terrain height querying: handled by `TerrainBehaviour.heightAt`.
- Terrain transformation updates: handled by `TerrainBehaviour.transform.updateMatrices()`.

## How it works
### Stitching terrain heights
1. Calculate the blending distance using `TerrainStitcher.distance(terrain)`, which is capped at 32 meters or one-quarter of the terrain's size.
2. Determine the footprint of the current terrain (`own`) and filter neighbors (`boxes`) to only include those overlapping the current terrain's footprint.
3. If no overlapping neighbors exist, the process exits early, returning `false`.
4. The terrain's transformation matrices are updated via `terrain.transform.updateMatrices()`.
5. The code iterates over every cell (`c`) in the terrain's grid.
6. For each cell, it iterates over all grid points (i, j) within the terrain's bounds.
7. It searches through all overlapping neighbors to find the closest neighbor edge (`d`) and its height (`h`) at that point, setting the minimum distance found as `dist` and the corresponding height difference as `target`.
8. If a valid `target` is found, the blending weight `w` is calculated based on the normalized distance `s = dist / blend`.
9. The cell's height is updated: `c.heights[k] += (target - c.heights[k]) * w`.
10. If modifications occurred (`touched` is true), the terrain's height version is incremented, and `changed` is set to `true`.
11. If `undoable` is true, `terrain.beginStroke('heights')` and `terrain.endStroke()` wrap the modification loop.
12. The method returns `changed`.

## Changing it
### Adjusting the maximum blending distance
1. Modify the logic within `TerrainStitcher.distance(terrain)` to change the hardcoded limit (currently 32) or the size ratio (currently `/ 4`).
2. Ensure that any calling code relying on this distance respects the new limits.

### Changing how neighbors are selected
1. Modify the filtering logic within `TerrainStitcher.stitch` to alter the overlap condition (currently checking for overlap within a 0.01 tolerance).
2. Update the tolerance value if necessary.

## Contracts & pitfalls
- The blending calculation relies on `terrain.transform.worldPosition` being accurate before the loop starts.
- The height modification is cumulative; if `undoable` is true, `terrain.beginStroke('heights')` and `terrain.endStroke()` must bracket all height changes.
- The blending weight `w` uses a smoothstep function based on the normalized distance `s`, which is derived from the minimum distance found to any neighbor.
- The initial check for overlapping neighbors (`boxes.length`) dictates whether any height modification occurs.

## Configuration
No configuration.
