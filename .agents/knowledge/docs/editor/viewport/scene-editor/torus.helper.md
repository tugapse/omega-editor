# TorusHelper (`editor/viewport/scene-editor/torus.helper.ts`)

This class is responsible for generating the vertex and index data for a torus shape and managing its storage in WebGL buffers for rendering.

## Look here to
- How to change the major radius or tube thickness of the rendered torus.
- Where to modify the segment counts (`radialSegments` or `tubularSegments`) to change geometry detail.
- How to trigger the rendering of the torus using a specific `Shader`.
- What parameters are required when instantiating `TorusHelper` for a new scene object.

## Not here
- The definition of the `Shader` object or `ShaderUniformsEnum` (defined in `omega-game-engine`).
- The main application entry point or scene management logic ([main.md](/main.md)).

## How it works
### Initialization Flow
1. The `TorusHelper` constructor is called with a `WebGL2RenderingContext` and geometric parameters (`radius`, `tubeRadius`, `radialSegments`, `tubularSegments`).
2. The private `init` method is called, which iterates through loops to calculate 3D coordinates (x, y, z) for all vertices based on the input parameters.
3. Simultaneously, the method calculates the triangle indices required to connect these vertices.
4. The `positionBuffer` is created, bound to `ARRAY_BUFFER`, and populated with the calculated `vertices` data using `gl.STATIC_DRAW`.
5. The `indexBuffer` is created, bound to `ELEMENT_ARRAY_BUFFER`, and populated with the calculated `indices` data using `gl.STATIC_DRAW`.
6. The `indexCount` is set to the total number of indices.

### Drawing Flow
1. The public `draw` method is called, requiring a `Shader` object.
2. It checks if the shader program exists (`shader._shaderProgram`).
3. It retrieves the attribute location for position data (`ShaderUniformsEnum.A_POSITION`).
4. The `positionBuffer` is bound to `ARRAY_BUFFER`, and vertex attribute pointers are configured for 3 floats.
5. The `indexBuffer` is bound to `ELEMENT_ARRAY_BUFFER`.
6. `gl.drawElements` is called using `gl.TRIANGLES` and the stored `indexCount`.
7. The vertex attribute array is disabled.

## Changing it
### Adjusting Torus Geometry Parameters
1. Modify the `radius`, `tubeRadius`, `radialSegments`, or `tubularSegments` arguments passed to the `TorusHelper` constructor.
2. Ensure the calling code correctly passes the `WebGL2RenderingContext` to the constructor.

### Changing Rendering Behavior
1. Modify the `draw` method to handle different shader states or uniforms if necessary.
2. Ensure the `Shader` object passed to `draw` has a valid `_shaderProgram` property.

## Contracts & pitfalls
- The `gl` context provided in the constructor must be a valid `WebGL2RenderingContext`.
- The `draw` method relies on the `Shader` object having a valid `_shaderProgram` property; if it is null or undefined, rendering is skipped.
- The geometry generation assumes `radialSegments` and `tubularSegments` are positive integers for correct indexing.
- The indices are calculated assuming a specific vertex layout (3 components per vertex).

## Configuration
No configuration.
