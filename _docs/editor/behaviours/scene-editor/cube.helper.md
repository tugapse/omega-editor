## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **CubeHelper** | [editor/behaviours/scene-editor/cube.helper.ts](/editor/behaviours/scene-editor/cube.helper.ts) |

This component is responsible for encapsulating the geometry and rendering logic for a standard cube primitive within the scene editor environment. It handles the creation of the necessary vertex and index data, initializes the associated rendering buffers using a specific WebGL context, and provides a method to draw the cube using a provided shader and color.

It functions as a concrete geometry provider and rendering utility, sitting between the high-level scene management logic and the low-level rendering pipeline managed by components like [Shader](/omega-game-engine/Shader.md) and [Mesh](/omega-game-engine/Mesh.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `CubeHelper` | Class | Manages the creation and rendering of a cube mesh. Requires a WebGL2RenderingContext, a Shader, and a pickingShader upon instantiation. |
| `draw(transformMatrix: mat4, color: Color, shader: Shader)` | Method | Renders the cube geometry using the specified shader, applying the provided transformation matrix and color. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `createMesh` method constructs the cube's geometry by defining 8 vertices (using `vec3` from `gl-matrix`) and a set of indices that define the 6 faces using triangles. The `initialize` method then uploads this geometry data to the GPU buffers via the provided `Shader` and `pickingShader`. The `draw` method binds the necessary buffers and executes a `gl.drawElements` call.
- **Side Effects:** Mutates the internal state of the `Mesh` object and interacts directly with the `WebGL2RenderingContext` (`this._gl`) to perform drawing operations.
- **Error Handling:** The `draw` method includes a guard clause (`if (!shader?._shaderProgram) return;`) to prevent execution if the shader program is not initialized.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix` (for `mat4`, `vec3`)
- **Internal:** [omega-game-engine/Mesh.md](/omega-game-engine/Mesh.md), [omega-game-engine/Shader.md](/omega-game-engine/Shader.md), [omega-game-engine/MeshData.md](/omega-game-engine/MeshData.md), [omega-game-engine/Color.md](/omega-game-engine/Color.md), [omega-game-engine/ColorMaterial.md](/omega-game-engine/ColorMaterial.md)