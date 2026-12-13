# ScaleBoxHelper (`src/editor/behaviours/scene-editor/scale-box.helper.ts`)

This class manages the WebGL resources required to render a standardized, centered cube used for scaling operations within the scene editor.

## Look here to
- How to initialize the cube geometry buffers for rendering.
- Where to find the `draw` method implementation for rendering the scale box.
- How to access the underlying WebGL context (`gl`) for custom rendering setup.

## Not here
- The definition of `Shader` or `ShaderUniformsEnum` (these come from `omega-game-engine`).
- The logic for calling the `draw` method (this is external to the helper).

## How it works
### Initialization Flow
1. The `ScaleBoxHelper` constructor accepts a `WebGL2RenderingContext` (`gl`).
2. The `init()` method is called, which defines the vertices (12 triangles forming a cube) and indices (36 elements).
3. `this.positionBuffer` is created and populated with the vertex data using `gl.STATIC_DRAW`.
4. `this.indexBuffer` is created and populated with the index data using `gl.STATIC_DRAW`.

### Drawing Flow
1. The `draw(shader: Shader)` method checks if `shader._shaderProgram` exists; if not, it exits.
2. It retrieves the attribute location for `ShaderUniformsEnum.A_POSITION` from the provided `shader`.
3. It binds `this.positionBuffer` to `ARRAY_BUFFER` and configures the vertex attribute pointer for 3 floats.
4. It binds `this.indexBuffer` to `ELEMENT_ARRAY_BUFFER`.
5. It executes `gl.drawElements` using 36 elements as triangles.
6. It disables the vertex attribute array corresponding to the position location.

## Changing it
### Modifying the Cube Geometry
1. Update the `vertices` array within the `init()` method to change the cube's shape or dimensions.
2. Update the `indices` array in `init()` if the topology (how vertices connect) needs to change.
3. Re-run the initialization logic to ensure buffers are correctly recreated with the new data.

## Contracts & pitfalls
- The `draw` method relies on the provided `shader` object having a valid `_shaderProgram` property.
- The `draw` method assumes the attribute location for `ShaderUniformsEnum.A_POSITION` will be found (`posLoc !== -1`).
- The cube geometry is hardcoded to be perfectly centered at (0, 0, 0).

## Configuration
No configuration.
