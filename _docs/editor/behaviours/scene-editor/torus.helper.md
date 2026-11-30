## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TorusHelper | [src/editor/behaviours/scene-editor/torus.helper.ts](/src/editor/behaviours/scene-editor/torus.helper.ts) |

This component is responsible for generating and managing the geometric data required to render a torus shape within a 3D scene. It handles the complex mathematical generation of vertices and indices based on specified radii and segment counts, storing this data efficiently in WebGL buffers.

It functions as a specialized geometry utility within the scene editor's rendering pipeline. It takes a WebGL context and configuration parameters to create a reusable, drawable mesh, which can then be utilized by rendering systems that rely on components like [Shader](/omega-game-engine/Shader.md) for visualization.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `TorusHelper` | Class | Constructs and manages the torus geometry. Initializes the necessary WebGL buffers based on provided dimensions. |
| `TorusHelper.draw` | Method | Renders the torus geometry using a provided [Shader](/omega-game-engine/Shader.md) instance, binding the pre-generated vertex and index buffers. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `init` method calculates the Cartesian coordinates for vertices using parametric equations for a torus, iterating over radial and tubular segments. It then generates triangle indices to form the mesh faces. These coordinates and indices are subsequently uploaded to `WebGLBuffer` objects (`positionBuffer` and `indexBuffer`). The `draw` method binds these buffers and executes `gl.drawElements` using the calculated `indexCount`.
- **Side Effects:** Interacts heavily with the WebGL rendering context (`this.gl`), creating and manipulating GPU buffers (`WebGLBuffer`).
- **Error Handling:** The `draw` method includes checks to ensure the provided `shader` has a valid shader program (`shader._shaderProgram`) and that the attribute location for `ShaderUniformsEnum.A_POSITION` is valid (not -1) before attempting to draw.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `omega-game-engine`
- **Internal:** [Shader](/omega-game-engine/Shader.md), [ShaderUniformsEnum](/omega-game-engine/ShaderUniformsEnum.md)