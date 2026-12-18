# PlanarQuadHelper (`src/editor/terrain/tools/planar-quad.helper.ts`)

This file manages the creation and rendering of a fixed L-shaped quad bracket geometry using WebGL2 for visual aids in the scene editor.

## Look here to
- How to draw the L-shaped quad bracket in the editor scene?
- Where is the geometry data (vertices and indices) for the planar quad defined?
- How do I render this specific marker using a given Shader object?
- What is the required WebGL2RenderingContext for initialization?

## Not here
- Shader uniform definitions: found in `omega-game-engine`.
- General scene rendering pipeline: handled by the engine context.

## How it works
### Initialization Flow
1. An instance of `PlanarQuadHelper` is created, requiring a `WebGL2RenderingContext`.
2. The `init()` method executes, which defines the fixed vertex and index data for the L-shaped quad bracket.
3. `this.gl.createBuffer()` is called to create `positionBuffer` and `indexBuffer`.
4. The vertex data is loaded into `positionBuffer` using `gl.STATIC_DRAW`.
5. The index data is loaded into `indexBuffer` using `gl.STATIC_DRAW`.

### Drawing Flow
1. The `draw(shader: Shader)` method is called, requiring a valid `Shader` object.
2. It checks if `shader._shaderProgram` exists; if not, it returns early.
3. It retrieves the attribute location for `ShaderUniformsEnum.A_POSITION` from the shader program.
4. `positionBuffer` is bound to `gl.ARRAY_BUFFER`, and the vertex attribute pointer is configured and enabled.
5. `indexBuffer` is bound to `gl.ELEMENT_ARRAY_BUFFER`.
6. `gl.drawElements` is called with 12 elements to render the triangles.
7. The vertex attribute array is disabled.

## Changing it
### Modifying the L-shaped Quad Geometry
1. Update the `vertices` array within the `init()` method to change the shape or size of the bracket.
2. Update the `indices` array within the `init()` method if the topology of the quad changes.
3. Ensure the new vertex count matches the index count (12 elements are currently used).

## Contracts & pitfalls
- The helper relies on the provided `WebGL2RenderingContext` being valid for all buffer operations.
- The `draw` method assumes the `Shader` object passed in has a valid `_shaderProgram` property.
- The geometry is hardcoded; changing the shape requires modifying the raw `Float32Array` and `Uint16Array` data in `init()`.

## Configuration
No configuration.
