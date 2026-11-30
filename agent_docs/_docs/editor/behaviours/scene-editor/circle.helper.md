## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| CircleHelper | [src/editor/behaviours/scene-editor/circle.helper.ts](/src/editor/behaviours/scene-editor/circle.helper.ts) |

This component is responsible for generating and managing the necessary WebGL buffers (vertex and index buffers) required to render a circle primitive. It encapsulates the geometry creation logic, allowing for the efficient drawing of circles either as connected lines or as individual points using a provided shader.

It functions as a low-level rendering utility within the scene editor context. It relies on the `omega-game-engine` for shader and context access, fitting into the rendering pipeline as a geometry provider that interfaces directly with the graphics context to draw shapes defined by its internal buffers.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `CircleHelper` | Class | Manages the geometry and rendering state for a circle primitive. |
| `draw(shader, pointSize, asPoints)` | Method | Renders the circle geometry using the provided shader. `asPoints` determines if rendering uses `POINTS` or `LINE_LOOP`. |
| `destroy()` | Method | Releases the underlying WebGL buffers associated with the circle geometry. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The constructor generates circle geometry (vertices and indices) based on a specified radius and segment count. It then uploads this data into dedicated `WebGLBuffer` objects for vertex and index data. The `draw` method binds these buffers, sets up vertex attributes, and executes the appropriate `gl.drawElements` call based on the `asPoints` flag.
- **Side Effects:** Interacts heavily with the WebGL rendering context (`_gl`), creating, binding, and deleting GPU buffers.
- **Error Handling:** Checks if the provided `shader` object has a `_shaderProgram` before attempting to use it in the `draw` method, returning early if the shader is invalid.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `omega-game-engine`
- **Internal:** None