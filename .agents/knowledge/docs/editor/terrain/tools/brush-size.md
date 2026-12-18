# BrushSize (`editor/terrain/tools/brush-size.ts`)

This file defines the constraints and logic for calculating the terrain brush size based on user input, specifically related to mouse wheel adjustments.

## Look here to
- How to adjust the minimum or maximum allowed brush size range?
- How to modify the scaling factor used when calculating the next brush size via `BrushSize.afterWheel`?
- Where is the logic for clamping the calculated brush size to the defined limits?

## Not here
- The visual representation or application of the brush size in the terrain editor.
- The input handling mechanism that triggers the calculation using `BrushSize.afterWheel`.

## How it works
### Calculating brush size from wheel notches
1. The `BrushSize.afterWheel` static method takes the current `radius` and the `notches` count as input.
2. It calculates a potential next size using `radius * Math.pow(1.12, notches)`.
3. It adjusts this potential size based on the sign of `notches`: if positive, it takes the maximum of the rounded next size or `radius + 1`; if negative, it takes the minimum of the rounded next size or `radius - 1`.
4. Finally, the result is clamped between `BRUSH_SIZE_RANGE[0]` (minimum) and `BRUSH_SIZE_RANGE[1]` (maximum).

## Changing it
### Adjusting the size range limits
1. Modify the `BRUSH_SIZE_RANGE` tuple in `editor/terrain/tools/brush-size.ts`.
2. Ensure any calling code respects these new bounds, as `BrushSize.afterWheel` enforces them.

### Changing the scaling factor
1. Modify the base `1.12` within the `BrushSize.afterWheel` calculation in `editor/terrain/tools/brush-size.ts`.
2. Test how this change affects the resulting brush size when `notches` are positive and negative.

## Contracts & pitfalls
- The `BrushSize.afterWheel` method assumes `radius` is a valid, positive starting point.
- The calculation logic for positive vs. negative notches (`Math.max` vs `Math.min`) dictates the step size behavior; changing this alters the feel of the zoom/size adjustment.
- The final output is strictly bounded by `BRUSH_SIZE_RANGE`.

## Configuration
No configuration.
