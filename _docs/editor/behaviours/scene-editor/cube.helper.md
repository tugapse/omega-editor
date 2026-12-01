## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| CubeHelper | [src/editor/behaviours/scene-editor/cube.helper.ts](/src/editor/behaviours/scene-editor/cube.helper.ts) |

This component is responsible for encapsulating the geometry and rendering logic for a standard cube primitive within the scene editor. Its primary responsibility is to construct the necessary vertex and index data for a cube mesh and provide methods to draw that mesh using a specified shader.

It functions as a concrete utility class within the scene editor subsystem. It relies on core rendering components like `Mesh`, `Shader`, and `MeshData` from the engine to manage its visual representation, allowing scene manipulation logic to instantiate and render standardized geometric objects.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `CubeHelper` | Class | Manages the creation and rendering of a cube mesh. Initialized with WebGL context and shaders. |
| `draw(transformMatrix: mat4, color: Color, shader: Shader)` | Method | Renders the cube mesh using the provided transformation matrix, color, and shader. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `createMesh` method generates the 3D coordinates (vertices) and the triangle indices required to define a closed cube geometry. The `draw` method uses the underlying WebGL context (`_gl`) to execute the draw call (`gl.drawElements`) after binding the necessary buffers and setting the material color on the provided `Shader`.
- **Side Effects:** Mutates the internal state of the `Mesh` object by assigning `MeshData`. Interacts directly with the WebGL rendering context (`_gl`) to perform drawing operations.
- **Error Handling:** Includes a check `if (!shader?._shaderProgram) return;` in the `draw` method to prevent execution if the shader program is not initialized.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix`
- **Internal:** [omega-game-engine](/omega-game-engine.md)