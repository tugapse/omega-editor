## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TorusHelper | [editor/behaviours/scene-editor/torus.helper.ts](/editor/behaviours/scene-editor/torus.helper.ts) |

This component is responsible for the geometric generation and rendering setup of a torus shape within a 3D scene context. It encapsulates the complex mathematical process of calculating the vertices and indices required to define the surface of a torus based on specified radii and segment counts.

It functions as a low-level geometry utility, providing the necessary data structures (vertex and index buffers) to be consumed by a rendering pipeline. It integrates with the engine's rendering context and relies on external shader definitions to execute the final drawing commands.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `TorusHelper` | Class | Constructs a torus geometry, initializing its vertex and index buffers based on provided parameters. |
| `draw(shader: Shader)` | Method | Executes the rendering of the torus geometry using the provided shader program and the underlying WebGL context. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `init` method calculates the 3D coordinates for vertices and the connectivity indices for triangles based on toroidal parametric equations. These arrays are then uploaded to dedicated WebGL buffers (`positionBuffer` and `indexBuffer`). The `draw` method binds these buffers and calls `gl.drawElements` to render the geometry.
- **Side Effects:** Interacts heavily with the WebGL context (`this.gl`), creating and manipulating GPU buffers (creating, binding, and buffering data).
- **Error Handling:** The `draw` method includes checks to ensure the provided `shader` object and its internal program handle (`shader._shaderProgram`) are valid before attempting to retrieve attribute locations.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `omega-game-engine` (for `Shader` and `ShaderUniformsEnum`).
- **Internal:** None.
