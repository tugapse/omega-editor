# TreeCurves (`editor/props/generators/tree/tree-curves.ts`)

This file provides static methods to calculate the value of a tree curve at a specific normalized position $x$, assuming linear interpolation between defined points.

## Look here to
- How to evaluate a `TreeCurve` at a specific normalized position $x$
- Implement interpolation logic for a tree curve based on its defined points
- Determine the value of a curve when $x$ is outside the defined range
- Modify the behavior when a `TreeCurve` has no defined points

## Not here
- The definition of `TreeCurve`: This is imported from `../../prop-types`.
- The overall tree recipe structure: This is related to the context where `TreeCurve` is used.

## How it works
### Calculating curve value at $x$
1. Check if `curve.length` is zero; if so, return 1.
2. Check if $x$ is less than or equal to the first point's x-coordinate (`curve[0][0]`); if true, return the first point's y-coordinate (`curve[0][1]`).
3. Iterate from the second point ($i=1$) up to the end of the curve.
4. If $x$ is less than or equal to the current point's x-coordinate (`curve[i][0]`):
    a. Get the previous point (`curve[i-1]`).
    b. If the x-coordinates are different (`x1 > x0`), perform linear interpolation: $y_0 + \frac{x - x_0}{x_1 - x_0} \times (y_1 - y_0)$.
    c. Otherwise (if $x_1 = x_0$), return the current point's y-coordinate (`y1`).
    d. Return the calculated value.
5. If the loop completes without finding a matching $x$, return the y-coordinate of the last point (`curve[curve.length - 1][1]`).

## Changing it
### Adjusting interpolation behavior
1. Modify the interpolation formula within the loop in `TreeCurves.at` if non-linear behavior is required.
2. Ensure that the input `TreeCurve` structure adheres to the expected `[x, y]` pairs.
3. Verify that the fallback logic for $x$ outside the range (returning boundary values) meets new requirements.

## Contracts & pitfalls
- The input `curve` must be an array of points where the x-coordinates are rising.
- If `curve.length` is 0, the function always returns 1.
- If $x$ is greater than the last defined x-coordinate, the function returns the y-value of the last point.
- If two consecutive points have the same x-coordinate, the function returns the y-value of the later point in that pair.

## Configuration
No configuration.
