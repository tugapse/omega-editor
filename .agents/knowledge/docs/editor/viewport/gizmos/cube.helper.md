# CubeHelper (`src/editor/viewport/gizmos/cube.helper.ts`)

This file is responsible for defining and managing the geometric data and rendering logic for a standard cube mesh used within the scene editor viewport.

## Look here to
- How to change the default size of the cube mesh when it is created?
- Where is the logic to bind the mesh buffers to a specific shader?
- How do I draw the cube using a custom transformation matrix and color?
- What shaders are required for cube rendering (main vs. picking)?

## Not here
- The definition of `Mesh`, `Shader`, `MeshData`, `Color`, or `ColorMaterial` are defined in `omega-game-engine`.
- The main application entry point or scene management is handled in `main.ts`.

## How it works
### Cube Initialization Flow
1. The `CubeHelper` constructor is called, requiring a `WebGL2RenderingContext`, a primary `Shader`, and a `pickingShader`.
2. `createMesh()` is called to generate the vertices and indices for the cube geometry, defaulting to a size of 0.2.
3. `initialize()` is called, which uses the `_gl` context to call `initBuffers` on both the primary `shader` and the `pickingShader`, linking them to the cube's `meshData`.

### Drawing the Cube Flow
1. The public `draw` method is called with a `transformMatrix`, `color`, and `shader`.
2. It first checks if the provided `shader` has a `_shaderProgram` before proceeding.
3. `shader.use()` is called, followed by `bind(shader)` to associate the cube's buffers with the active shader.
4. The color is set on the shader's material: `(shader.material as ColorMaterial).color.set(...)`.
5. `_gl.drawElements` is executed using the cube's indices to render the geometry.

## Changing it
### Modifying Cube Geometry
1. Modify the `vertices` or `indices` arrays within `createMesh()` to alter the cube's shape or topology.
2. If the size needs to be dynamic, adjust the default parameter in `createMesh(size = 0.2)`.
3. Ensure that any changes to geometry are reflected in the `MeshData` passed to the constructor.

### Changing Rendering Behavior
1. To change how the cube is drawn, modify the `draw` method, specifically how `shader.use()` or `this.bind(shader)` is called.
2. If the color application needs to change, modify the line accessing `(shader.material as ColorMaterial).color.set(...)`.

## Contracts & pitfalls
- The `CubeHelper` relies on the provided `Shader` instances having a valid `_shaderProgram` before `draw()` is called.
- The `draw` method assumes that if the `shader` is a `ColorMaterial`, it has a `.color` property that can be set via `toVec4()`.
- The `initialize` method requires that both the primary and picking shaders support `initBuffers` using the `meshData`.

## Configuration
No configuration.
