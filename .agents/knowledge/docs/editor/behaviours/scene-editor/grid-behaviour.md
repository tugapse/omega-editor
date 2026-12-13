# EditorGridBehaviour (`src/editor/behaviours/scene-editor/grid-behaviour.ts`)

This class implements a visual grid overlay within the scene editor, rendering lines based on configurable parameters.

## Look here to
- How to change the color of the grid lines being rendered.
- Where to adjust the spacing or density of the grid lines (the count parameter).
- How to switch the plane orientation for the grid projection ('xz' vs 'xy').
- How to control the visibility of the grid overlay during rendering.

## Not here
- The underlying geometry data structure for the grid: managed by `MeshData`.
- The rendering context initialization: handled by the `RendererBehaviour` base class.
- The specific implementation of line drawing primitives: handled by `drawLine`.

## How it works
### Initialization and Setup
1. The constructor initializes the `RendererBehaviour`, sets the rendering layer to `RenderLayer.POST_SCENE`, sets the depth function to `DephFunction.Less`, and calls `createMesh()` to set up the mesh structure.
2. The `draw()` method acts as the entry point for rendering; it checks for shader availability and the `active` flag before proceeding.
3. If not initialized, `initialize()` is called before drawing.
4. The shader is used, the material color is set using `gridColor`, and `drawHorizontalLines(count)` followed by `drawVerticalLines(count)` are called to render the grid structure.

### Drawing Vertical Lines
1. The `drawVerticalLines(count)` method iterates from `-count` to `count` for the x-coordinate.
2. For each x, it calculates the start point (`fromV`) at `(x, -count)` and the end point (`toV`) at `(x, count)` using `setPoint`.
3. `drawLine(fromV, toV)` is called to render the line segment.

### Drawing Horizontal Lines
1. The `drawHorizontalLines(count)` method iterates from `-count` to `count` for the z-coordinate.
2. For each z, it calculates the start point (`fromH`) at `(-count, z)` and the end point (`toH`) at `(count, z)` using `setPoint`.
3. `drawLine(fromH, toH)` is called to render the line segment.

## Changing it
### Adjusting Grid Density
1. Modify the `count` parameter passed to `drawHorizontalLines` or `drawVerticalLines` within the `draw()` method to change the number of lines drawn.

### Changing Grid Color
1. Modify the `gridColor` property in the constructor or instance scope to change the color used by `ColorMaterial`.

### Changing Grid Plane
1. Update the `plane` property (e.g., from `'xz'` to `'xy'`) to alter how coordinates are mapped when calling `setPoint`.

## Contracts & pitfalls
- The `draw()` method relies on `this.active` being true to execute rendering logic.
- The `setPoint` method strictly enforces the coordinate mapping based on the `this.plane` value ('xy' vs 'xz').
- The rendering relies on the `RendererBehaviour` correctly setting up the underlying WebGL context and shader pipeline.

## Configuration
No configuration.
