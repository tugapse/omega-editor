# ShapePoints (`editor/inspectors/sprite-shape-inspector/shape-points.ts`)

This file provides static utility methods for manipulating arrays of `Point2` coordinates, specifically for editing shape points within an inspector context.

## Look here to
- how to update a single coordinate (x or y) of an existing shape point
- how to programmatically add a new point to the end of a shape's point list
- what the `copy` method does when creating a mutable version of the points array
- how to ensure coordinate values are rounded to three decimal places when setting them

## Not here
- The definition of `Point2`: provided by `omega-game-engine`.
- The overall structure of the sprite inspector: handled by other components.

## How it works
### Setting a Coordinate
1. Call `ShapePoints.setCoordinate` with the existing `points`, the target `index`, the `axis` (0 for x, 1 for y), and the new `value`.
2. The method checks if `value` is finite and if `index` is within bounds; if not, it returns `null`.
3. A copy of the input `points` is created via `ShapePoints.copy`.
4. The specified coordinate in the copied array is updated, applying rounding to three decimal places (`Math.round(value * 1000) / 1000`).
5. The modified array is returned.

### Appending a Point
1. Call `ShapePoints.append` with the existing `points`.
2. A copy of the input `points` is created via `ShapePoints.copy`.
3. It checks if the last point exists; if not, it returns a default point `[[0, 0]]`.
4. It calculates the `step` vector between the last two points (or defaults to `[1, 0]` if only one point exists).
5. It calculates the `next` point based on the `step`, handling the case where the step length is near zero.
6. The new point is pushed onto the copied array, rounded to two decimal places.
7. The new array is returned.

### Copying Points
1. Call `ShapePoints.copy` with the input `points`.
2. A new array is returned where each point is a shallow copy of the original point's coordinates.

## Changing it
### Modifying rounding precision in `setCoordinate`
1. Locate `ShapePoints.setCoordinate`.
2. Change the rounding logic from `Math.round(value * 1000) / 1000` to the desired precision.
3. Verify that the input validation (`!Number.isFinite(value) || index < 0 || index >= points.length`) remains intact.

### Changing the default step calculation in `append`
1. Locate `ShapePoints.append`.
2. Modify the default step calculation: `before ? [last[0] - before[0], last[1] - before[1]] : [1, 0]`.
3. If the default step needs to change, ensure the logic for handling the single-point case is updated accordingly.

## Contracts & pitfalls
- `setCoordinate` returns `null` if the input `value` is not a finite number or if the `index` is out of bounds.
- `append` relies on the geometric relationship between the last two points to determine the next point's direction; if the last two points are identical, it defaults to adding a point one unit right.
- All coordinate modifications in `setCoordinate` are rounded to three decimal places.
- All coordinates added in `append` are rounded to two decimal places.

## Configuration
No configuration.
