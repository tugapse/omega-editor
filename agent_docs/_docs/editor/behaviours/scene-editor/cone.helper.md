## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| ConeHelper | [src/editor/behaviours/scene-editor/cone.helper.ts](/src/editor/behaviours/scene-editor/cone.helper.ts) |

This component is responsible for generating and managing the necessary WebGL buffers (vertex and index) required to render a 3D cone geometry. It encapsulates the logic for creating the geometric data, including defining the cone's tip, base vertices, and the triangular indices that form the cone's surface and base.

It functions as a low-level rendering utility within the scene editor's behavior system. It takes a `WebGL2RenderingContext` to initialize its GPU resources and provides a `draw` method to render the pre-calculated geometry using a provided `Shader` object, integrating it into the rendering pipeline managed by the engine.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ConeHelper` | Class | Manages the geometry and rendering state for a cone primitive. |
| `draw(shader: Shader)` | Method | Renders the cone geometry using the provided shader, binding the necessary vertex and index buffers. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The constructor calls `createConeGeometry` to generate vertex and index arrays based on provided radius, height, and segment count. It then uploads these arrays to dedicated `WebGLBuffer` objects (`vertexBuffer` and `indexBuffer`) on the GPU. The `draw` method binds these buffers, sets up the vertex attribute pointers for position data, and executes `gl.drawElements` to render the triangles.
- **Side Effects:** Mutates external state by creating and managing `WebGLBuffer` resources on the GPU context (`_gl`).
- **Error Handling:** Checks if the provided `shader` object has a `_shaderProgram` before attempting to use it in the `draw` method, returning early if the shader is invalid.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `omega-game-engine` (for `Shader` and `ShaderUniformsEnum`).
- **Internal:** None found in the MANIFEST.