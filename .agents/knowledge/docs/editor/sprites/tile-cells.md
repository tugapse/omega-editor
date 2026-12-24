# TileCells (`src/editor/sprites/tile-cells.ts`)

This file provides static utility methods for geometric calculations related to tilemaps, specifically determining where a ray intersects a tile plane, mapping local coordinates to grid cells, and generating a sequence of cells along a line segment.

## Look here to
- how to calculate the cell coordinates where a ray intersects the tilemap's local XY plane
- how to convert a local coordinate point into its corresponding tile grid cell index
- how to generate all tile cells that lie on a straight line between two specified cells
- what the input parameters `origin`, `direction`, and `model` mean for ray intersection
- what the constraints are for the `cell` function regarding grid boundaries

## Not here
- The definition or structure of the tilemap itself
- The rendering pipeline that consumes these cell coordinates

## How it works
### Calculating Ray Intersection
1. Call `TileCells.localHit(origin, direction, model)` to find the intersection point.
2. The function inverts the `model` matrix.
3. It transforms the `origin` (with w=1) and `direction` (with w=0) using the inverse matrix.
4. It checks if the transformed direction's Z component (`d[2]`) is non-zero; if not, it returns `null`.
5. It calculates the parameter $t = -o[2] / d[2]$.
6. If $t < 0$, it returns `null` (intersection is behind the origin).
7. Otherwise, it returns the local $(x, y)$ coordinates of the hit point.

### Mapping Local Point to Cell
1. Call `TileCells.cell(local, tileSize, width, height)` with the local coordinates, tile size, and map dimensions.
2. It calculates the cell indices by flooring the local coordinates divided by `tileSize`.
3. It checks if the resulting $(x, y)$ indices are within the bounds $[0, width-1]$ and $[0, height-1]$.
4. If within bounds, it returns the cell coordinates; otherwise, it returns `null`.

### Generating Line Cells
1. Call `TileCells.line(from, to)` to generate the sequence.
2. It determines the maximum absolute difference in coordinates (`steps`) between `from` and `to`.
3. It iterates from $i=0$ to `steps`.
4. In each iteration, it calculates the interpolated cell coordinates $(c)$ based on $t = i / steps$.
5. It pushes $c$ to the output array only if it is the first element or if it differs from the last element pushed, ensuring no duplicate adjacent cells.

## Changing it
### Adjusting Ray Intersection Tolerance
1. Modify the threshold `1e-9` within `TileCells.localHit` to change the sensitivity for checking if the ray is parallel to the tile plane.
2. Ensure that any downstream logic relying on the returned coordinates handles the `null` return value correctly.

### Changing Cell Boundary Logic
1. Modify the boundary checks (`x >= 0 && y >= 0 && x < width && y < height`) in `TileCells.cell` to change how out-of-bounds points are handled (e.g., clamping instead of returning `null`).
2. Update any calling code that expects a cell index to handle the new behavior if the boundary logic changes.

## Contracts & pitfalls
- `localHit` assumes the `model` matrix is invertible; if `mat4.invert` returns `null`, the function immediately returns `null`.
- `cell` relies on `tileSize` being positive; division by zero or negative tile sizes will result in incorrect or unexpected cell indices.
- `line` includes both the starting and ending cells in the returned array.
- The `line` function ensures no adjacent duplicate cells are returned, which is critical for gapless stroke rendering.

## Configuration
No configuration.
