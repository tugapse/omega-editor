# BoundingBoxGizmo (`src/editor/viewport/gizmos/bounding-box-gizmo.ts`)

This file manages the visual representation (gizmo) of a bounding box by handling the wireframe drawing logic within the scene editor.

## Look here to
- how to change the default color or line width of the selected bounding box
- where to modify the drawing logic for the wireframe representation
- how to adjust the padding applied around the bounding box during drawing
- what parameters `drawBoundingBox` requires to render a box

## Not here
- The definition of `BoundingBox` or `Vector3`: these are imported from `omega-game-engine`.
- The implementation of drawing primitives: handled by the injected `RendererBehaviour` instance.

## How it works
### Drawing the wireframe
1. The `drawBoundingBox` method receives a `boundingBox` and an optional `spacing`.
2. It deconstructs the min/max coordinates from the `boundingBox`.
3. It calculates 8 specific `Vector3` points (e.g., `topLeftFar`, `topRightNear`) by applying the `spacing` offset to the bounding box limits.
4. It calls `this.renderer.drawLine` multiple times to draw the four sides of the "top left" quad, the four sides of the "top right" quad, and the four connecting horizontal lines, using the calculated points.

## Changing it
### Adjusting visual appearance
1. Modify `selectedBoundingBoxColor` to change the default color used for the gizmo.
2. Modify `selectedBoundingBoxLineWidth` to change the default line thickness.

### Modifying wireframe geometry
1. Change the calculation of the 8 corner points within `drawBoundingBox` to alter how the box is positioned or scaled relative to the input `boundingBox`.
2. Adjust the sequence of calls to `this.renderer.drawLine` within `drawBoundingBox` to change which edges are drawn.

## Contracts & pitfalls
- The `drawBoundingBox` method assumes the input `boundingBox` contains valid `min_x/y/z` and `max_x/y/z` values.
- The drawing logic is hardcoded to a specific "looking from front" orientation; changing this requires recalculating all 8 corner points.
- The `spacing` parameter is applied symmetrically around the bounding box limits.

## Configuration
No configuration.
