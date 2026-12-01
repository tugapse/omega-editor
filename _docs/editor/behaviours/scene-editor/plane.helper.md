## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **PlaneHelper** | [src/editor/behaviours/scene-editor/plane.helper.ts](/src/editor/behaviours/scene-editor/plane.helper.ts) |

This component is responsible for generating and managing the geometric data necessary to render a planar surface within the scene editor. It initializes a 3x3 grid of vertices, creating both solid quad indices for filled rendering and separate line indices for structural wireframe visualization.

This class acts as a specialized geometry utility within the scene editor subsystem. It relies on the `omega-game-engine` for shader and rendering context access, allowing it to provide pre-built, optimized mesh data for rendering via methods like `drawSolid` and `drawLines`.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `PlaneHelper` | Class | Manages the creation and rendering of a structured plane mesh using WebGL2. |
| `drawSolid(shader: Shader)` | Method | Renders the plane using the solid quad indices, requiring a valid `Shader` instance. |
| `drawLines(shader: Shader)` | Method | Renders the internal structural grid lines of the plane, requiring a valid `Shader` instance. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `init` method constructs vertex data for a 3x3 grid. It then calculates two sets of indices: one set for drawing solid triangles (quads) and another set for drawing connected line segments. These arrays are subsequently uploaded to dedicated WebGL buffers (`positionBuffer`, `indexBuffer`, `lineIndexBuffer`). The drawing methods use these buffers, binding the position data to the vertex attribute and the appropriate index buffer (solid or lines) to execute the draw calls.
- **Side Effects:** Interacts heavily with the WebGL2RenderingContext (`this.gl`) to create, bind, and populate GPU buffers.
- **Error Handling:** Methods check if the provided `shader` has a valid `_shaderProgram` before proceeding with rendering. They also check if the attribute location (`posLoc`) is valid (not -1) before configuring vertex attributes.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `omega-game-engine`
- **Internal:** None