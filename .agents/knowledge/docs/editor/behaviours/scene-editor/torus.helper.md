# TorusHelper (`editor/behaviours/scene-editor/torus.helper.ts`)

This class is responsible for generating and managing the geometric data (vertices and indices) required to render a torus shape using WebGL2, and provides a method to draw that shape using a provided shader.

## Look here to
- modify the geometric parameters (radius, tubeRadius, segment counts) used when creating a torus shape
- implement a custom drawing routine for the torus geometry
- understand how the torus vertices and indices are calculated during initialization
- adjust the WebGL buffer binding or attribute setup in the `draw` method

## Not here
- Shader program management: Handled by the `Shader` object passed into the `draw` method.
- Core engine rendering context: The `WebGL2RenderingContext` is passed into the constructor.

## How it works
### Torus Initialization Flow
1. The `TorusHelper` constructor is called with a `WebGL2RenderingContext` and geometric parameters (`radius`, `tubeRadius`, `radialSegments`, `tubularSegments`).
2. The private `init` method is executed.
3. Vertices are calculated by iterating through `radialSegments` (v) and `tubularSegments` (u) to determine X, Y, Z coordinates based on the torus formula.
4. Indices are calculated by iterating through the segments to form triangles, referencing the calculated vertices.
5. `this.indexCount` is set to the total number of indices.
6. A `positionBuffer` is created and populated with the `vertices` data using `gl.STATIC_DRAW`.
7. An `indexBuffer` is created and populated with the `indices` data using `gl.STATIC_DRAW`.

### Drawing Flow
1. The public `draw` method is called with a `Shader` object.
2. It checks if the shader has a program (`shader._shaderProgram`).
3. It retrieves the attribute location for `ShaderUniformsEnum.A_POSITION` from the shader program.
4. The `positionBuffer` is bound to `gl.ARRAY_BUFFER`, and the vertex attribute pointer is configured for 3 floats.
5. The `indexBuffer` is bound to `gl.ELEMENT_ARRAY_BUFFER`.
6. `gl.drawElements` is called using `gl.TRIANGLES` and `this.indexCount`.
7. The vertex attribute array is disabled.

## Changing it
### Adjusting Torus Geometry Parameters
1. Modify the arguments passed to the `TorusHelper` constructor (e.g., change `radius` or `tubeRadius`).
2. If the geometry calculation needs to change (e.g., adding normals), modify the vertex generation loop inside `init`.
3. Ensure the `draw` method correctly uses the updated buffer data if the geometry changes dynamically (though current implementation is static).

## Contracts & pitfalls
- The `draw` method assumes the provided `Shader` object has a property `_shaderProgram` which is a valid WebGL program ID.
- The `draw` method relies on `ShaderUniformsEnum.A_POSITION` existing and having a valid attribute location (`posLoc !== -1`).
- The geometry generation assumes standard mathematical definitions for a torus; altering the formulas requires careful verification of the resulting vertex/index mapping.
- The buffers are created with `gl.STATIC_DRAW`, meaning geometry changes require re-running the entire `init` process and re-uploading data.

## Configuration
No configuration.
