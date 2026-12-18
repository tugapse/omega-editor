# ScaleBoxHelper (`src/editor/viewport/scene-editor/scale-box.helper.ts`)

This file provides a helper class, `ScaleBoxHelper`, responsible for initializing and drawing a standardized, centered cube geometry (scale box) using WebGL2.

## Look here to
- How do I draw the scale box geometry using a specific shader?
- Where is the WebGL2 context required for initializing the scale box buffers?
- What are the specific vertex and index data used to define the centered cube?
- How is the scale box drawn when the shader program is unavailable?

## Not here
- The definition of the `Shader` object or `ShaderUniformsEnum` is external.
- The logic for setting up the rendering pipeline beyond drawing the geometry is handled elsewhere.

## How it works
### Initialization Flow
1. A `ScaleBoxHelper` instance is created, requiring a `WebGL2RenderingContext` (`gl`).
2. The `init()` method is called, which populates the geometry buffers.
3. Vertices (12 points defining the cube) and indices (36 triangles) are defined as `Float32Array` and `Uint16Array` respectively.
4. `this.positionBuffer` is created and populated with vertex data using `gl.ARRAY_BUFFER`.
5. `this.indexBuffer` is created and populated with index data using `gl.ELEMENT_ARRAY_BUFFER`.

### Drawing Flow
1. The `draw(shader: Shader)` method is called.
2. It first checks if `shader._shaderProgram` exists; if not, it returns early.
3. It retrieves the attribute location for `ShaderUniformsEnum.A_POSITION` from the shader program.
4. It binds `this.positionBuffer` to `gl.ARRAY_BUFFER` and configures the vertex attribute pointer (3 floats, no normalization, stride 0, offset 0).
5. It binds `this.indexBuffer` to `gl.ELEMENT_ARRAY_BUFFER`.
6. It executes `gl.drawElements` using 36 elements.
7. It disables the vertex attribute array.

## Changing it
### Modifying the Scale Box Geometry
1. Update the `vertices` array within the `init()` method to change the cube's shape or size.
2. Update the `indices` array within the `init()` method if the topology needs to change.
3. Ensure the `draw()` method correctly references the updated buffers.

## Contracts & pitfalls
- The `draw` method relies on `shader._shaderProgram` being present; if it is null/undefined, drawing is skipped.
- The `draw` method assumes the attribute location for `ShaderUniformsEnum.A_POSITION` will be valid (not -1).
- The geometry buffers are initialized once in the constructor via `init()` and are static; they are not re-initialized on subsequent calls to `draw()`.

## Configuration
No configuration.
