## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| PlaneHelper | [editor/behaviours/scene-editor/plane.helper.ts](/editor/behaviours/scene-editor/plane.helper.ts) |

This component is responsible for generating and managing the geometric data required to render a planar surface within the scene editor. It pre-calculates the vertex positions, triangle indices (for solid rendering), and line indices (for structural visualization) based on a fixed grid structure. Its primary responsibility is to encapsulate the WebGL buffer setup and the drawing logic for a structured plane.

This class acts as a low-level rendering utility within the scene editor subsystem. It relies on the `WebGL2RenderingContext` to initialize its buffers and interacts with external rendering contexts provided by the `omega-game-engine` for drawing. It supports rendering both the filled surface and its underlying structural grid separately.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `PlaneHelper` | Class | Manages the geometry and rendering buffers for a structured plane. Requires a `WebGL2RenderingContext` upon instantiation. |
| `drawSolid(shader: Shader)` | Method | Renders the fully filled surface of the plane using the stored triangle indices. |
| `drawLines(shader: Shader)` | Method | Renders the internal structural grid lines of the plane using the stored line indices. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `init()` method constructs a 3x3 grid of vertices. It then iterates through this grid to populate two sets of indices: one for solid quads (rendered as triangles) and one for structural lines. These vertex and index arrays are then uploaded to dedicated `WebGLBuffer` objects (`positionBuffer`, `indexBuffer`, `lineIndexBuffer`). The `drawSolid` and `drawLines` methods bind these buffers and execute the appropriate WebGL drawing calls (`gl.drawElements`).
- **Side Effects:** Interacts heavily with the WebGL context (`this.gl`) by creating, binding, and buffering GPU resources (buffers).
- **Error Handling:** Checks if `shader._shaderProgram` is available before attempting to draw, returning early if it is null or undefined. It also checks if the attribute location (`posLoc`) is valid (`!== -1`) before proceeding with attribute setup.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `omega-game-engine`
- **Internal:** None
