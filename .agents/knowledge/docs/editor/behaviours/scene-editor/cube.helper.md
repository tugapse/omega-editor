# CubeHelper (`src/editor/behaviours/scene-editor/cube.helper.ts`)

This file is responsible for creating and managing a geometric cube mesh, providing methods to initialize its rendering buffers and draw the cube using specified shaders and transformations.

## Look here to
- how to create a cube mesh with a specific size
- where to bind the mesh buffers for rendering and picking
- how to draw the cube using a specific `transformMatrix` and `Color`
- what shaders are required for the cube's rendering pipeline

## Not here
- The definition of `Mesh`, `Shader`, `MeshData`, `Color`, or `ColorMaterial` (these are imported from `omega-game-engine`).
- The logic for setting the cube's position or scale (this is handled by the `transformMatrix` passed to `draw`).

## How it works
### Cube Initialization Flow
1. A `CubeHelper` instance is created, requiring a `WebGL2RenderingContext` (`_gl`), a rendering `Shader`, and a picking `Shader`.
2. The constructor calls `createMesh()` to generate the vertex and index data for the cube, storing it in `this.mesh.meshData`.
3. The constructor then calls `initialize()` which calls `shader.initBuffers()` on both the main `shader` and the `pickingShader` using the cube's `meshData`.

### Drawing the Cube Flow
1. The `draw` method is called with a `transformMatrix`, `color`, and a `shader`.
2. It checks if the provided `shader` has a `_shaderProgram`. If not, it returns early.
3. `shader.use()` is called, followed by `this.bind(shader)` to activate the mesh buffers for the given shader.
4. The color is set on the shader's material: `(shader.material as ColorMaterial).color.set(...color.toVec4())`.
5. `this._gl.drawElements` is called using `this.mesh.meshData.indices.length` to render the cube geometry.

## Changing it
### Modifying Cube Geometry
1. Adjust the `size` parameter in the `createMesh` call if a different default size is needed.
2. Modify the `vertices` or `indices` arrays within `createMesh` to change the shape or topology of the cube.
3. Ensure any dependent systems that rely on the cube's structure are updated if the vertex/index count changes.

### Changing Rendering Pipeline
1. If the cube needs to use a different shader, update the `Shader` instance passed into the `CubeHelper` constructor.
2. If the picking mechanism needs to use a different shader, update the `pickingShader` instance passed into the constructor.
3. If the rendering logic needs to change (e.g., adding uniforms), modify the `draw` method, ensuring the `shader` object supports the required methods.

## Contracts & pitfalls
- The `draw` method assumes that the provided `shader` object has a property `_shaderProgram` which is truthy for drawing to occur.
- The `draw` method assumes that `shader.material` is an instance of `ColorMaterial` to correctly set the color property.
- The cube's geometry is hardcoded; changing its structure requires manually updating the `vertices` and `indices` arrays in `createMesh`.

## Configuration
No configuration.
