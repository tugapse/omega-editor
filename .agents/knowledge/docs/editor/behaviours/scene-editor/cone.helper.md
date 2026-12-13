# ConeHelper (`src/editor/behaviours/scene-editor/cone.helper.ts`)

This class is responsible for generating and managing the WebGL buffers required to render a cone geometry within the scene editor.

## Look here to
- How to change the default dimensions (radius, height, segments) of the cone geometry.
- Where to modify the rendering pipeline for the cone using the `draw` method.
- How to initialize the cone helper with a specific WebGL context.
- What parameters control the geometry generation in `createConeGeometry`.

## Not here
- Shader program management: Handled by the `Shader` object passed to `draw`.
- Core engine rendering context: The `_gl` context is injected via the constructor.

## How it works
### Cone Initialization
1. The `ConeHelper` constructor is called, requiring a `WebGL2RenderingContext` (`_gl`).
2. `createConeGeometry` is called to generate the vertex and index data for the cone based on default parameters.
3. The vertex data is uploaded to `vertexBuffer` using `_gl.STATIC_DRAW`.
4. The index data is uploaded to `indexBuffer` using `_gl.STATIC_DRAW`.

### Cone Rendering
1. The `draw` method is called, requiring a `Shader` object.
2. The shader is activated using `shader.use()`.
3. The vertex buffer is bound, and the position attribute location is retrieved and enabled.
4. The index buffer is bound, and `shader.loadDataIntoShader()` is called.
5. `_gl.drawElements` executes the rendering using `TRIANGLES` mode and the stored `indexCount`.
6. The vertex attribute array is disabled.

## Changing it
### Adjusting Cone Geometry Parameters
1. Modify the default values for `radius`, `height`, or `segments` within the `createConeGeometry` method signature.
2. If custom parameters are needed, ensure the constructor is called with the desired values, although the current implementation relies on defaults unless overridden during instantiation.

## Contracts & pitfalls
- The constructor requires a valid `WebGL2RenderingContext` (`_gl`).
- The `draw` method requires a `Shader` object that has a valid `_shaderProgram` property.
- The geometry generation relies on `segments` being greater than 0 to avoid errors in indexing.

## Configuration
No configuration.
