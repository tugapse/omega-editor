# BoundingBoxGizmo (`src/editor/behaviours/scene-editor/gizmos/bounding-box-gizmo.ts`)

This file implements the logic for drawing a wireframe bounding box visualization within the scene editor using a provided renderer.

## Look here to
- change the default color or line width of the selected bounding box
- modify the geometric calculation for drawing the wireframe of a bounding box
- adjust the padding applied around the bounding box when drawing it
- implement a different drawing style for the bounding box visualization

## Not here
- The definition of `BoundingBox`: provided by `omega-game-engine`.
- The implementation of drawing primitives like `drawLine`: handled by the injected `RendererBehaviour` instance.

## How it works
### Drawing the bounding box wireframe
1. The `drawBoundingBox` method is called, accepting a `BoundingBox` and an optional `spacing`.
2. The method extracts min/max coordinates from the input `boundingBox`.
3. It calculates eight corner points (e.g., `topLeftFar`, `topLeftNear`) based on the bounding box limits and the provided `spacing`.
4. It calls `this.renderer.drawLine` multiple times to draw the four sides of the "top left far quad" and the four sides of the "top right far right quad".
5. Finally, it calls `this.renderer.drawLine` four more times to draw the connecting horizontal lines between the two quads.

## Changing it
### Adjusting the bounding box drawing style
1. Modify `selectedBoundingBoxColor` to change the default color used for the box.
2. Modify `selectedBoundingBoxLineWidth` to change the default line thickness.
3. If the drawing logic needs to change, modify the coordinate calculations within `drawBoundingBox`.
4. If the rendering dependency changes, update the constructor injection to accept a different renderer type.

## Contracts & pitfalls
- The `drawBoundingBox` method assumes the input `boundingBox` object contains `min_x`, `min_y`, `min_z`, `max_x`, `max_y`, and `max_z` properties.
- The drawing relies on the injected `renderer` instance having a functional `drawLine(Vector3, Vector3)` method.
- The drawing logic is hardcoded to look from the "front" perspective, which dictates the specific quad connections.

## Configuration
No configuration.
