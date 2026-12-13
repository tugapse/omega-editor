# PlanarQuadHelper (`src/editor/behaviours/scene-editor/planar-quad.helper.ts`)

This class is responsible for initializing and drawing a fixed, solid L-shaped quad bracket geometry using WebGL2.

## Look here to
- How to draw the specific L-shaped quad bracket geometry?
- Where is the WebGL setup for the planar quad stored?
- How to use `PlanarQuadHelper` to render geometry in a scene?
- What are the vertex and index data used for the quad?

## Not here
- Shader uniform definitions: found in `omega-game-engine` (`ShaderUniformsEnum`).
- The main scene rendering loop: this class only handles the drawing primitive.

## How it works
### Initialization
1. The `PlanarQuadHelper` is instantiated with a `WebGL2RenderingContext`.
2. The `init()` method runs, defining fixed vertex data (12 vertices for the L-shape) and index data (12 indices).
3. `this.positionBuffer` is created and populated with the vertex data using `gl.STATIC_DRAW`.
4. `this.indexBuffer` is created and populated with the index data using `gl.STATIC_DRAW`.

### Drawing the Quad
1. The `draw(shader: Shader)` method is called, requiring a valid `Shader` object.
2. It retrieves the attribute location for `ShaderUniformsEnum.A_POSITION` from the shader's program.
3. It binds `this.positionBuffer` to the ARRAY_BUFFER and configures the vertex attribute pointer (3 floats, no normalization, stride 0).
4. It binds `this.indexBuffer` to the ELEMENT_ARRAY_BUFFER.
5. It executes `gl.drawElements` using `TRIANGLES` with 12 elements.
6. It disables the vertex attribute array after drawing.

## Changing it
### Modifying the L-shape geometry
1. Update the `vertices` array within the `init()` method to define the new coordinates.
2. Update the `indices` array if the topology of the quad changes.
3. Re-instantiate `PlanarQuadHelper` with the new data, or modify the buffer data directly if the helper instance is reused.

## Contracts & pitfalls
- The helper assumes the provided `Shader` object has a valid `_shaderProgram` property.
- The `draw` method relies on `ShaderUniformsEnum.A_POSITION` existing and having a valid attribute location (`posLoc !== -1`).
- The geometry is hardcoded; changing the shape requires modifying the fixed `vertices` and `indices` arrays in `init()`.

## Configuration
No configuration.
