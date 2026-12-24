# ShapeHandles (`editor/sprites/shape-handles.ts`)

This file provides static utility methods for geometric calculations related to manipulating the points of a sprite shape, such as finding the nearest point or side under a mouse cursor, and for modifying the point array itself.

## Look here to
- determine which point on a shape is closest to a given mouse position within a radius
- find the closest edge or side of a closed or open shape to the mouse cursor
- implement logic to add a new point at a specific index within a shape's point array
- implement logic to remove a point from a shape's point array while respecting a minimum point count
- check if two sets of shape points are geometrically identical
- ensure coordinate values are rounded to two decimal places for consistent input/output

## Not here
- The definition of `Point2` or `ScreenPoint` (these are imported types).
- The core rendering logic that consumes these points.

## How it works
### Finding Nearest Point
1. `ShapeHandles.nearestPoint` iterates over the `screen` array of `ScreenPoint`s.
2. It calculates the distance (`d`) between each point `p` and the `mouse` coordinates.
3. It tracks the index (`best`) corresponding to the minimum distance found that is less than or equal to the provided `radius`.

### Finding Nearest Side
1. `ShapeHandles.nearestSide` iterates through potential sides defined by pairs of points $(a, b)$ in the `screen` array.
2. It determines the number of sides based on whether `closed` is true (using `screen.length` or `screen.length - 1`).
3. For each side, it calls the private helper `ShapeHandles.toSegment` to calculate the perpendicular distance (`d`) from the `mouse` to the segment.
4. It tracks the index (`best`) corresponding to the minimum distance found that is less than or equal to the provided `radius`.

### Inserting a Point
1. `ShapeHandles.insert` maps the input `points` array to a new array of `Point2`s.
2. It uses `splice` to insert the new point at `index + 1` in the resulting array.

### Removing a Point
1. `ShapeHandles.remove` maps the input `points` array to a new array of `Point2`s.
2. It checks if the current length is greater than `min` and if `index` is valid; if so, it uses `splice` to remove the point at `index`.

## Changing it
### Modifying Point Proximity Checks
1. Adjust the distance calculation logic within `ShapeHandles.nearestPoint` if the definition of "nearest" needs to change (e.g., using squared distance).
2. Adjust the loop bounds or segment calculation within `ShapeHandles.nearestSide` if the definition of "side" changes for open shapes.

### Changing Point Array Modification Rules
1. Modify the condition `out.length > min` in `ShapeHandles.remove` to change when a point is allowed to be removed.
2. Adjust the insertion offset (`index + 1`) in `ShapeHandles.insert` if points should be inserted before or after the specified index.

## Contracts & pitfalls
- `ShapeHandles.nearestPoint` returns -1 if no point within `radius` is found, even if the input array is not empty.
- `ShapeHandles.nearestSide` returns -1 if no side within `radius` is found.
- `ShapeHandles.remove` will not remove a point if the resulting array size would be less than `min`.
- `ShapeHandles.toSegment` handles zero-length segments by defaulting the projection parameter `t` to 0.
- The `rounded` function enforces a strict two-decimal place rounding for coordinate consistency.

## Configuration
No configuration.
