## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| ConeHelper | [editor/behaviours/scene-editor/cone.helper.ts](/editor/behaviours/scene-editor/cone.helper.ts) |

This component is responsible for generating and managing the geometric data required to render a cone primitive within a 3D scene. Its primary responsibility is encapsulating the WebGL buffer setup—storing vertex positions and triangle indices—for a cone shape, allowing for efficient rendering calls.

It functions as a low-level geometry utility within the scene editing subsystem. It provides the concrete rendering implementation for a cone, which is used by higher-level scene management logic, potentially interacting with components like [Shader](/omega-game-engine/Shader) to visualize objects in the editor environment.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ConeHelper` | Class | Manages the geometry buffers for a cone. The constructor initializes the buffers based on provided dimensions. |
| `draw(shader: Shader)` | Method | Executes the rendering pipeline for the cone using the provided shader object, binding the necessary vertex and index buffers. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `createConeGeometry` method calculates the vertices and indices for a cone based on specified radius, height, and segment count. The constructor then uploads this data into dedicated WebGL buffers (`vertexBuffer` and `indexBuffer`). The `draw` method binds these buffers, sets up vertex attributes, and issues a `gl.drawElements` call.
- **Side Effects:** Interacts heavily with the WebGL context (`_gl`) by creating, binding, and buffering data to GPU memory (creating `WebGLBuffer`s).
- **Error Handling:** Checks if the provided `shader` object is valid and if it contains a `_shaderProgram` before attempting to draw.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `omega-game-engine` (specifically `Shader` and `ShaderUniformsEnum`).
- **Internal:** None.
