# EditorGridBehaviour (`src/editor/viewport/scene-editor/grid-behaviour.ts`)

This file implements the `EditorGridBehaviour`, which is responsible for rendering a visual grid overlay onto the scene editor's ground plane using a custom shader.

## Look here to
- How to change the color or width of the grid lines drawn by `EditorGridBehaviour`?
- Where is the logic to switch the grid plane between 'xz' (ground) and 'xy' (top-down)?
- How to modify the number of grid segments drawn by `drawVerticalLines` or `drawHorizontalLines`?
- What needs to be done to activate or deactivate the grid rendering?

## Not here
- The actual geometry data generation is currently a placeholder in `createGridVertices`.
- The rendering pipeline setup (like `RendererBehaviour` inheritance) is handled elsewhere.
- The specific implementation of `ColorMaterial` or `Shader` is defined in `omega-game-engine`.

## How it works
### Initialization Flow
1. The `EditorGridBehaviour` constructor initializes the `Shader` using a `ColorMaterial`.
2. It sets `dephMode` to `DephFunction.Less` and `renderLayer` to `RenderLayer.POST_SCENE`.
3. `createMesh()` is called to initialize the `Mesh` and `MeshData`.
4. The behaviour is set to inactive (`this.active = false`).

### Drawing Flow
1. The `draw()` method checks if the shader is ready and if `this.active` is true; otherwise, it returns.
2. If not initialized, `this.initialize()` is called.
3. The shader is used, and `this.gridColor` is set on the material.
4. `drawHorizontalLines(count)` is called to render lines along the Z-axis.
5. `drawVerticalLines(count)` is called to render lines along the X-axis.
6. The shader is released.

### Line Drawing Flow (Vertical)
1. `drawVerticalLines` iterates from `x = -count` to `count`.
2. For each `x`, `setPoint` converts the coordinate pair $(x, -count)$ and $(x, count)$ into 3D vectors using the configured `this.plane`.
3. `drawLine` is called between these two points.

### Line Drawing Flow (Horizontal)
1. `drawHorizontalLines` iterates from `z = -count` to `count`.
2. For each `z`, `setPoint` converts the coordinate pair $(-count, z)$ and $(count, z)$ into 3D vectors using the configured `this.plane`.
3. `drawLine` is called between these two points.

## Changing it
### Changing Grid Color or Width
1. Modify the `gridColor` property to a new `Color` instance.
2. Modify the `gridLineWidt` property to the desired line width.

### Changing the Grid Plane
1. Change the `this.plane` property from `'xz'` to `'xy'` (or vice versa) in the constructor or via external setter if one were present.
2. Verify that `setPoint` correctly maps the coordinates based on the new `this.plane` setting.

### Adjusting Grid Density
1. Modify the default value of `count` passed to `drawHorizontalLines` or `drawVerticalLines` in the `draw()` method, or adjust the default parameter in those methods.

## Contracts & pitfalls
- The grid rendering relies on `this.active` being true for `draw()` to execute.
- `setPoint` assumes that if `this.plane` is `'xy'`, the third coordinate (Z) should be 0, and if it is `'xz'`, the second coordinate (Y) should be 0.
- The `draw()` method relies on `this.shader?._shaderProgram` being correctly populated by the `Shader` initialization.
- The `drawLine` method must correctly interpret the `Vector3` inputs provided by `setPoint`.

## Configuration
No configuration.
