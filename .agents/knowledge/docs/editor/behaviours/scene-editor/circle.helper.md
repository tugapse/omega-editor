# CircleHelper (`editor/behaviours/scene-editor/circle.helper.ts`)

This class manages the creation, rendering, and destruction of circle geometry using WebGL buffers for use within the scene editor.

## Look here to
- How to change the default radius or segment count when initializing a circle helper.
- Where to modify the rendering mode (line loop vs. points) for the circle.
- How to ensure the WebGL resources are properly released when a circle is removed from the scene.
- Where to find the location of the A_POSITION attribute in the shader.

## Not here
- The definition of `Shader` or `ShaderUniformsEnum`: these are imported from `omega-game-engine`.
- The logic for how `shader.loadDataIntoShader()` populates uniforms: this is handled by the `Shader` object.

## How it works
### Initialization Flow
1. The `CircleHelper` constructor is called, requiring a `WebGL2RenderingContext` (`_gl`).
2. `createCircleGeometry` is called to generate vertex and index data based on default radius (1.0) and segments (64).
3. The vertex data is loaded into `this.vertexBuffer` using `_gl.ARRAY_BUFFER`.
4. The index data is loaded into `this.indexBuffer` using `_gl.ELEMENT_ARRAY_BUFFER`.

### Drawing Flow
1. The `draw` method is called with a `shader`, an optional `pointSize`, and an `asPoints` flag.
2. It checks if the `shader` has a program (`shader?._shaderProgram`).
3. The position attribute location is retrieved from the shader program.
4. Vertex buffers are bound, and the attribute pointer is configured for 3 floats.
5. The shader's data is loaded via `shader.loadDataIntoShader()`.
6. If `asPoints` is true, `pointSize` is set as a uniform, and `_gl.POINTS` is used for drawing.
7. Otherwise, `_gl.LINE_LOOP` is used for drawing.
8. Vertex attributes are disabled, and the method completes.

### Cleanup Flow
1. The `destroy` method is called to release GPU memory.
2. `this._gl.deleteBuffer` is called for both `this.vertexBuffer` and `this.indexBuffer`.

## Changing it
### Adjusting Circle Geometry Parameters
1. Modify the `radius` or `segments` arguments passed to `createCircleGeometry` during the instantiation of `CircleHelper`.
2. If the geometry generation logic needs to change (e.g., adding Z-depth), modify `createCircleGeometry`.

### Changing Rendering Mode
1. Modify the boolean logic within the `draw` method to change the default drawing primitive used when `asPoints` is false (currently `_gl.LINE_LOOP`).
2. If a new primitive type is needed, ensure the corresponding constant is available in `omega-game-engine`.

## Contracts & pitfalls
- The constructor assumes that `this._gl` is a valid `WebGL2RenderingContext`.
- The `draw` method relies on `shader._shaderProgram` existing before drawing can occur.
- The `draw` method assumes the shader program has an attribute location for `ShaderUniformsEnum.A_POSITION`.
- The `destroy` method must be called explicitly to prevent WebGL resource leaks.

## Configuration
No configuration.
