# CircleHelper (`editor/viewport/gizmos/circle.helper.ts`)

This file manages the creation, rendering, and destruction of a circle geometry using WebGL2, abstracting low-level buffer management.

## Look here to
- How do I change the default segment count or radius when creating a circle?
- Where is the logic to switch between drawing the circle as points versus a line loop?
- How do I ensure the WebGL buffers are properly released when the circle is no longer needed?
- What are the required inputs for the `draw` method when rendering the circle?

## Not here
- The definition of `Shader` or `ShaderUniformsEnum` is external to this file.
- The specific implementation of `shader.loadDataIntoShader()` is external.

## How it works
### Circle Construction Flow
1. The `CircleHelper` constructor is called, requiring a `WebGL2RenderingContext` (`_gl`).
2. `createCircleGeometry` is called to generate vertex and index data based on default radius (1.0) and segments (64).
3. A vertex buffer (`vertexBuffer`) is created, bound to `ARRAY_BUFFER`, and populated with the generated vertices.
4. An index buffer (`indexBuffer`) is created, bound to `ELEMENT_ARRAY_BUFFER`, and populated with the generated indices.

### Rendering Flow (`draw`)
1. The `draw` method is called with a `Shader` object. It first checks if `shader?._shaderProgram` exists; if not, it exits.
2. `shader.use()` is called to activate the shader program.
3. The vertex buffer is bound, and the position attribute location is retrieved and enabled using `vertexAttribPointer`.
4. The index buffer is bound to `ELEMENT_ARRAY_BUFFER`.
5. `shader.loadDataIntoShader()` is executed.
6. If `asPoints` is true, `pointSize` is set as a uniform, and `_gl.drawElements` is called with `_gl.POINTS`.
7. If `asPoints` is false, `_gl.drawElements` is called with `_gl.LINE_LOOP`.
8. The position vertex attribute array is disabled, and the method completes.

### Cleanup Flow (`destroy`)
1. The `destroy` method is called.
2. `_gl.deleteBuffer` is called for both `vertexBuffer` and `indexBuffer` to free GPU memory.

## Changing it
### Modifying Circle Geometry Parameters
1. Modify the `createCircleGeometry` method signature to accept custom `radius` and `segments`.
2. Update the constructor to accept these parameters if they are to override the defaults.
3. Ensure any calling code updates its instantiation to pass the new parameters.

### Changing Rendering Mode
1. Modify the `draw` method to change the default value of the `asPoints` parameter.
2. If changing the logic for how points are drawn, update the call to `shader.setFloat('u_pointSize', pointSize)` within the `if (asPoints)` block.

## Contracts & pitfalls
- The constructor assumes that `_gl` is a valid `WebGL2RenderingContext` capable of creating and managing buffers.
- The `draw` method relies on the `Shader` object having a valid `_shaderProgram` property.
- The `draw` method assumes the shader program has a uniform named `u_pointSize` if `asPoints` is true.
- The `destroy` method must be called explicitly by the caller to prevent WebGL memory leaks.

## Configuration
No configuration.
