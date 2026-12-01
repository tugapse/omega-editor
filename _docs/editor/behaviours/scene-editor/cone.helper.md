## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| ConeHelper | [src/editor/behaviours/scene-editor/cone.helper.ts](/src/editor/behaviours/scene-editor/cone.helper.ts) |

This component is responsible for generating and managing the necessary WebGL resources (vertex and index buffers) required to render a 3D cone primitive. It encapsulates the geometry creation logic, allowing for the efficient reuse of cone mesh data across different rendering contexts.

It functions as a low-level geometry utility within the scene editor's rendering pipeline. It relies on the `omega-game-engine` for shader and rendering context interaction, providing a concrete, reusable mesh object that can be drawn using a provided [Shader](/omega-game-engine/Shader.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ConeHelper` | Class | Manages the creation, storage, and rendering of a cone mesh geometry using WebGL buffers. |
| `draw(shader: Shader)` | Method | Executes the rendering pass for the cone using the provided shader, binding the necessary vertex and index buffers. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The constructor initializes the cone geometry by calling `createConeGeometry`, which generates vertices and indices based on specified radius, height, and segment count. These arrays are then uploaded to dedicated `WebGLBuffer` instances (one for vertices, one for indices). The `draw` method binds these buffers, configures the vertex attribute pointers according to the shader's expected layout (specifically for `ShaderUniformsEnum.A_POSITION`), and executes `gl.drawElements`.
- **Side Effects:** Mutates external state by creating and managing `WebGLBuffer` objects on the GPU context (`_gl`).
- **Error Handling:** Checks if the provided `shader` object has a valid `_shaderProgram` before attempting to draw, returning early if it is null.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `omega-game-engine`
- **Internal:** None