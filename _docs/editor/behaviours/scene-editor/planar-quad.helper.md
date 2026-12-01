## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| PlanarQuadHelper | [src/editor/behaviours/scene-editor/planar-quad.helper.ts](/src/editor/behaviours/scene-editor/planar-quad.helper.ts) |

This component is responsible for managing and rendering a specific, predefined geometric shape—an L-shaped quad bracket—within a 3D scene environment. It encapsulates the necessary WebGL resources (vertex and index buffers) required to draw this fixed geometry efficiently.

It functions as a low-level rendering utility, specifically designed to provide a reusable visual element for the scene editor. It integrates with the rendering pipeline by accepting a `Shader` object, which allows it to utilize the necessary shader program and uniform data provided by the engine, fitting into the rendering service layer of the application.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `PlanarQuadHelper` | Class | Manages the geometry buffers for the L-shaped quad. Instantiated with a WebGL2RenderingContext, it initializes the geometry data upon construction. |
| `draw(shader: Shader)` | Method | Executes the rendering process for the stored geometry using the provided `Shader` instance. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `init` method hardcodes the vertex data (coordinates) and index data for the L-shaped quad. It then uses WebGL calls to create and populate `positionBuffer` (ARRAY_BUFFER) and `indexBuffer` (ELEMENT_ARRAY_BUFFER) with this static data. The `draw` method binds these buffers, sets the vertex attribute pointer for position data, and issues a `gl.drawElements` call using the stored indices.
- **Side Effects:** Mutates the external state of the provided `WebGL2RenderingContext` (`this.gl`) by creating, binding, and buffering GPU resources.
- **Error Handling:** Checks if `shader._shaderProgram` is null before drawing. It also checks if the attribute location for `ShaderUniformsEnum.A_POSITION` is valid (`!== -1`) before attempting to set up the vertex attributes.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix` (for `mat4`, `vec3`), `omega-game-engine` (for `Shader`, `ShaderUniformsEnum`).
- **Internal:** None.