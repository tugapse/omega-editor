# Palette Placement Logic (`editor/shader-graph/palette/palette-place.ts`)

This file defines the geometric structure for placement coordinates and provides a utility function to constrain a box's position within a defined area while respecting margins.

## Look here to
- How to calculate the top-left corner (`Place`) of an element when it must fit within a boundary.
- Implement boundary constraints for element placement within a container area.
- Determine the correct starting coordinates when an element exceeds the available space.

## Not here
- Logic for rendering the shader graph palette itself.
- Definitions for the `size` or `area` objects beyond their structure.

## How it works
### Calculating constrained placement
1. The function `placeInside` takes the requested placement (`at`), the element's dimensions (`size`), the container dimensions (`area`), and an optional `margin`.
2. It uses the helper function `fit` to calculate the constrained X and Y coordinates.
3. `fit` determines the final coordinate by taking the maximum of the `margin` and the minimum of the requested start position (`start`) and the maximum allowed position (`room - margin - length`).
4. The result is returned as a new `Place` object containing the calculated `x` and `y`.

## Changing it
### Adjusting the default margin
1. Modify the default value of `margin` within the `placeInside` function signature.
2. Update any calling sites that rely on the default margin to ensure consistency.

### Changing the placement logic
1. Modify the `fit` helper function within `placeInside` to alter how the minimum/maximum constraints are calculated.
2. Verify that the new logic still respects the core requirement: never passing the left or top edge, but allowing margin violations if the element is too large.

## Contracts & pitfalls
- The `placeInside` function assumes that `size.width` and `size.height` are non-negative.
- The function guarantees the resulting `Place` will not be outside the area defined by `margin` on the top/left edges, but it may sit at the margin if the element is too large for the area.
- The `margin` parameter defaults to 6 if not provided.

## Configuration
No configuration.
