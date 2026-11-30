## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| PlaneHelper | [src/editor/behaviours/scene-editor/plane.helper.ts](/src/editor/behaviours/scene-editor/plane.helper.ts) |

This component is responsible for generating and managing the necessary WebGL buffers to represent a geometric plane within the scene editor. It initializes two distinct sets of geometry: a solid mesh representation (for filled surfaces) and a line representation (for structural grid lines). The plane is constructed based on a fixed 3x3 grid division, generating vertices and corresponding indices for both solid quads and connecting lines.

The `PlaneHelper` acts as a low-level rendering utility within the scene editor's behaviour layer. It abstracts the complex process of buffer creation, data population, and drawing commands, allowing higher-level scene management logic to request either the solid or the wireframe view of the plane using the provided [Shader](/omega-game-engine/Shader.ts).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| PlaneHelper | Class | Manages the geometry and rendering of a plane mesh. Requires a `WebGL2RenderingContext` upon instantiation. |
| drawSolid | Method | Draws the plane using the solid quad geometry defined in the internal index buffer. Requires a valid `Shader` instance. |
| drawLines | Method | Draws the internal structural grid lines of the plane using the dedicated line index buffer. Requires a valid `Shader` instance. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `init` method calculates vertices and indices for a 3x3 grid. It populates three distinct WebGL buffers: one for vertex positions (`positionBuffer`), one for solid triangle indices (`indexBuffer`), and one for line segment indices (`lineIndexBuffer`). The `drawSolid` and `drawLines` methods bind the appropriate buffers and execute `gl.drawElements` calls using `TRIANGLES` or `LINES` primitives, respectively.
- **Side Effects:** Interacts heavily with the WebGL context (`this.gl`), creating and manipulating GPU buffers (`WebGLBuffer`).
- **Error Handling:** Checks if the provided `Shader` object has a valid `_shaderProgram` before attempting to draw, and checks if the attribute location (`posLoc`) is valid (`!== -1`) before configuring vertex attributes.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `omega-game-engine`
- **Internal:** [Shader](/omega-game-engine/Shader.ts), [ShaderUniformsEnum](/omega-game-engine/ShaderUniformsEnum.ts)