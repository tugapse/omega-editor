# TerrainShapeGizmo (`src/editor/terrain/tools/terrain-shape-gizmo.ts`)

This file manages the visual representation (gizmo) of selected relief shapes, including drawing the shape's outline, handles, and painted map data over the viewport.

## Look here to
- How to detect which shape handle is currently under the mouse using `TerrainShapeGizmo.handleAt`.
- How to draw the outline of a shape, respecting whether it is soft or solid.
- How to render the painted map data as a collection of dots using `TerrainShapeGizmo.drawMap`.
- What inputs are required to draw a shape gizmo, specifically the `TerrainOverlay` and `TerrainBehaviour`.

## Not here
- The definition of `LayerShape` itself: see [editor/terrain/relief/layers/layer-types.md](/editor/terrain/relief/layers/layer-types.md).
- The calculation of shape handles: see [editor/terrain/relief/layers/shape-handles.ts](/editor/terrain/relief/layers/shape-handles.md).
- The projection logic for terrain points: this relies on `TerrainOverlay` and `TerrainGizmoSpace`.

## How it works
### Drawing a shape gizmo
1. A `TerrainGizmoSpace` is instantiated using the provided `terrain`.
2. A projection function is created using `overlay.project` applied to points derived from `space.groundPoint`.
3. If `shape.kind` is `'painted'` and a `map` exists, `TerrainShapeGizmo.drawMap` is called first.
4. The outline is drawn by iterating over `ShapeHandles.outline(shape, space.frame)`:
    a. For each line, the appropriate `ctx.strokeStyle` and `ctx.setLineDash` are set based on `line.soft`.
    b. The line is drawn by projecting its points via the `project` function, handling open/closed paths.
5. The handles are drawn by iterating over `ShapeHandles.of(shape, space.frame)`:
    a. Each handle's screen position is calculated via `project`.
    b. The drawing style (fill color, radius `r`) is determined based on whether the handle matches the `hover` state or its `role`.
    c. The shape is drawn as a rectangle (if `role` is 'center') or a circle (otherwise).

### Drawing a painted map
1. The `scale` factor is determined based on whether the `map` is `Uint8Array` (scaling by 1/255) or `Float32Array` (scaling by 1).
2. The `stride` is calculated to ensure the number of dots does not exceed `MAX_DOTS`.
3. Nested loops iterate over the map indices using the calculated `stride`.
4. The intensity `w` is calculated, and if it is below 0.03, the dot is skipped.
5. The world coordinates are projected using `project(i / n, j / n)`.
6. The dot is drawn using `ctx.fillRect` with an opacity derived from `w`.

## Changing it
### Adjusting dot density for painted maps
1. Modify the `MAX_DOTS` constant at the top of the file to change the maximum number of dots rendered.
2. If the change affects performance significantly, review the `stride` calculation within `TerrainShapeGizmo.drawMap` to ensure it correctly scales based on the new limit.

### Changing handle drawing appearance
1. Modify the logic inside the handle loop in `TerrainShapeGizmo.draw` to change the `r` calculation or the `ctx.fillStyle` assignment based on `h.id === hover` or `h.role`.
2. If the visual change requires a new handle role, ensure the definition in [editor/terrain/relief/layers/shape-handles.ts](/editor/terrain/relief/layers/shape-handles.md) supports it.

## Contracts & pitfalls
- The `project` function must successfully return a valid `[number, number]` pair for all points being drawn; otherwise, the corresponding line segment or handle will be skipped or drawn incorrectly.
- The `map` array in `drawMap` must be accessible via `j * size + i` indexing, assuming `size` corresponds to the dimensions of the map data.
- The `hover` parameter in `draw` must accurately reflect the handle currently under the mouse for correct visual feedback (e.g., different fill color).

## Configuration
No configuration.
