# ConeHelper (`src/editor/viewport/gizmos/cone.helper.ts`)

This file manages the geometry generation and rendering pipeline specifically for a cone mesh within the viewport gizmos.

## Look here to
- How do I change the base radius or height of the cone geometry?
- Where is the logic to draw the cone using a specific shader?
- How can I modify the number of segments used when creating the cone shape?
- What are the underlying WebGL buffers used to store the cone's vertices and indices?

## Not here
- Shader uniform definitions: These are managed by `omega-game-engine` and referenced via `ShaderUniformsEnum`.
- The main rendering loop or viewport setup: This component only handles the geometry and drawing call.

## How it works
### Cone Geometry Construction
1. The `ConeHelper` constructor is called with a `WebGL2RenderingContext` (`_gl`).
2. `createConeGeometry()` is called to generate the raw vertex and index data based on default or provided parameters (radius, height, segments).
3. The vertex data is uploaded to `this.vertexBuffer` using `_gl.ARRAY_BUFFER` and `STATIC_DRAW`.
4. The index data is uploaded to `this.indexBuffer` using `_gl.ELEMENT_ARRAY_BUFFER` and `STATIC_DRAW`.

### Rendering the Cone
1. The `draw(shader)` method is called, requiring a `Shader` object.
2. It checks if `shader?._shaderProgram` exists; if not, it exits.
3. The shader is activated using `shader.use()`.
4. The vertex buffer is bound, and the position attribute location is retrieved and enabled.
5. The index buffer is bound, and `shader.loadDataIntoShader()` is called.
6. The cone is drawn using `_gl.drawElements` with `TRIANGLES` mode, using the stored `indexCount`.
7. The vertex attribute array is disabled.

## Changing it
### Adjusting Cone Dimensions
1. Modify the default values for `radius`, `height`, or `segments` within the `createConeGeometry` method signature.
2. If dynamic sizing is required, ensure the calling code passes the desired parameters to the constructor or a dedicated setup method (if one were added).

### Changing Rendering Behavior
1. Modify the `draw` method to change the drawing primitive (e.g., from `TRIANGLES` to `LINES`) in `_gl.drawElements`.
2. If the shader requires different attribute locations, update the call to `this._gl.getAttribLocation` using `ShaderUniformsEnum`.

## Contracts & pitfalls
- The constructor requires a valid `WebGL2RenderingContext` (`_gl`) to function; failure to provide one will cause runtime errors during buffer creation.
- The `draw` method assumes the provided `Shader` object has a valid `_shaderProgram` property.
- The geometry generation relies on specific indexing logic: the tip is index 0, base vertices start at index 1, and the base center is at `segments + 1`.
- The `draw` method assumes the shader expects vertex data at `ShaderUniformsEnum.A_POSITION`.

## Configuration
No configuration.
