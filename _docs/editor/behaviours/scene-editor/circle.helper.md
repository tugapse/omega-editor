## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| CircleHelper | [src/editor/behaviours/scene-editor/circle.helper.ts](/src/editor/behaviours/scene-editor/circle.helper.ts) |

This component is responsible for generating and managing the necessary WebGL buffers (vertex and index buffers) required to render a geometric circle primitive. It encapsulates the low-level details of setting up geometry data—including vertex positions and connectivity indices—into GPU-accessible buffers, allowing for efficient rendering operations.

It serves as a specialized utility within the scene editing subsystem. It is designed to be instantiated and utilized by higher-level scene management logic, such as the main scene editor view, which requires a reusable, performant object for drawing circular shapes onto the canvas.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `CircleHelper` | Class | Manages the creation, rendering, and destruction of a circle geometry using WebGL buffers. |
| `draw(shader, pointSize, asPoints)` | Method | Renders the circle geometry using the provided shader. It supports drawing either as connected lines (`LINE_LOOP`) or as individual points (`POINTS`). |
| `destroy()` | Method | Releases the underlying WebGL buffers (`vertexBuffer` and `indexBuffer`) from the GPU memory. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The constructor generates circle geometry using `createCircleGeometry`, which calculates vertices and indices based on a specified radius and segment count. The `draw` method binds these pre-generated buffers to the active shader program, configures vertex attributes, and executes the appropriate draw call (`gl.drawElements`) based on the `asPoints` flag.
- **Side Effects:** Interacts heavily with the WebGL rendering context (`_gl`), performing buffer creation, data uploading (`bufferData`), attribute configuration, and drawing commands.
- **Error Handling:** Checks if `shader?._shaderProgram` is available before attempting to use the shader in the `draw` method, preventing runtime errors if the shader is not properly initialized.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `omega-game-engine`
- **Internal:** [omega-game-engine](/omega-game-engine.md)