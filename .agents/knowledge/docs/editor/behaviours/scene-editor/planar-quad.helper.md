## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| PlanarQuadHelper | [editor/behaviours/scene-editor/planar-quad.helper.ts](/editor/behaviours/scene-editor/planar-quad.helper.ts) |

This component is responsible for generating and managing the geometry data required to render a specific visual primitive: a solid L-shaped quad bracket. Its primary responsibility is to handle the low-level setup of vertex and index buffers on the WebGL context, allowing for efficient rendering of this fixed shape.

It functions as a specialized geometry utility within the scene editing system. It is instantiated with a WebGL2RenderingContext and provides a public method, `draw`, which utilizes a provided `Shader` object to render the pre-defined geometry, fitting into the rendering pipeline managed by components like [omega-game-engine](/omega-game-engine.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| PlanarQuadHelper | Class | Manages the geometry for an L-shaped quad bracket. Constructed with a WebGL2RenderingContext. |
| draw | Method | Renders the stored L-shaped quad using the provided shader object. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `init` method hardcodes the vertex coordinates and triangle indices for the L-shaped quad. These arrays are then used to create and populate `WebGLBuffer` objects (position and index buffers) on the GPU. The `draw` method retrieves the necessary attribute location from the shader and executes `gl.drawElements` to render the geometry.
- **Side Effects:** Interacts directly with the WebGL2RenderingContext (`this.gl`) to create, bind, and buffer data to the GPU, which constitutes a direct interaction with the rendering hardware state.
- **Error Handling:** The `draw` method includes checks to ensure the shader program is available (`if (!shader._shaderProgram) return;`) and that the position attribute location is valid (`if (posLoc === -1) return;`) before attempting rendering.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix` (for `mat4`, `vec3`), `omega-game-engine` (for `Shader`, `ShaderUniformsEnum`).
- **Internal:** None.
