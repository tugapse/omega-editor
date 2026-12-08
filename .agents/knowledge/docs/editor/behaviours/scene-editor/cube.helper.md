## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| CubeHelper | /editor/behaviours/scene-editor/cube.helper.ts |

This component is responsible for generating and managing the geometric data for a standard cube primitive. Its primary responsibility is to encapsulate the creation of vertex and index buffers required to render a 3D cube shape using WebGL contexts. It abstracts the low-level details of mesh construction, allowing higher-level systems to request a ready-to-render cube object.

The `CubeHelper` acts as a specialized geometry utility within the scene editing subsystem. It relies on core engine components like `Mesh`, `Shader`, and `MeshData` from `omega-game-engine` to construct its representation. It integrates into the rendering pipeline by providing a concrete mesh object that can be drawn using a specified `Shader` and `ColorMaterial`, fitting into the scene object definition layer.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `CubeHelper` | Class | Manages the creation and rendering logic for a cube mesh. |
| `draw(transformMatrix: mat4, color: Color, shader: Shader)` | Method | Renders the cube mesh using the provided transformation matrix, color, and shader. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The constructor initializes the helper by calling `createMesh`, which defines the vertices and indices for a cube based on an optional size parameter. The `draw` method binds the necessary buffers to the provided shader, sets the material color, and executes a `gl.drawElements` call using the stored mesh data.
- **Side Effects:** Interacts with the WebGL context (`_gl`) to initialize buffers and perform drawing operations.
- **Error Handling:** Checks if `shader?._shaderProgram` is defined before attempting to draw, returning early if the shader program is unavailable.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix` (for `mat4`, `vec3`), `omega-game-engine` (for `Mesh`, `Shader`, `MeshData`, `Color`, `ColorMaterial`).
- **Internal:** None.
