## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| ScaleBoxHelper | [src/editor/behaviours/scene-editor/scale-box.helper.ts](/src/editor/behaviours/scene-editor/scale-box.helper.ts) |

This component is responsible for managing and rendering a standardized 3D bounding box, often used as a visual gizmo or scale indicator within the scene editor. It encapsulates the geometry (vertices and indices) of a cube and provides the necessary methods to draw this geometry using a provided rendering shader.

It functions as a low-level rendering utility within the scene editor subsystem. It relies on the `omega-game-engine` for shader definitions and WebGL context access, fitting into the rendering pipeline layer responsible for visual feedback mechanisms like selection boxes or transformation handles.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| ScaleBoxHelper | Class | Manages the geometry and rendering logic for a standardized scale box cube. |
| draw | Method | Renders the internal cube geometry using the provided `Shader` instance. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `init` method pre-calculates and buffers the vertices and indices for a centered cube into WebGL buffers (`positionBuffer` and `indexBuffer`). The `draw` method then binds these buffers, sets up the vertex attribute pointers using the location derived from the provided `Shader`, and executes a `gl.drawElements` call to render the 36 triangles that form the cube.
- **Side Effects:** Interacts heavily with the WebGL2RenderingContext (`this.gl`) to create, bind, and populate GPU buffers, thus mutating the state of the rendering context.
- **Error Handling:** The `draw` method includes checks to ensure the shader program is initialized (`if (!shader._shaderProgram) return;`) and that the attribute location for `ShaderUniformsEnum.A_POSITION` is valid (`if (posLoc === -1) return;`), preventing rendering errors if the shader setup is incomplete.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `omega-game-engine`
- **Internal:** None