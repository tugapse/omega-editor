## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| CircleHelper | [editor/behaviours/scene-editor/circle.helper.ts](/editor/behaviours/scene-editor/circle.helper.ts) |

This component is responsible for generating and managing the WebGL geometry required to render a circle primitive. It encapsulates the creation of vertex and index buffers, allowing for efficient rendering of circular shapes within the scene editor context. Its primary responsibility is to abstract the low-level WebGL buffer management away from the rendering pipeline.

It functions as a specialized geometry utility within the scene editor's rendering subsystem. It relies on the `omega-game-engine` types, specifically `Shader` and `ShaderUniformsEnum`, to interface correctly with the rendering context, making it a foundational geometry provider for visual elements managed by components like [CircleHelper](/editor/behaviours/scene-editor/circle.helper.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `CircleHelper` | Class | Manages the geometry buffers for a circle. Constructed with a WebGL2RenderingContext. |
| `draw(shader: Shader, pointSize: number = 1.0, asPoints: boolean = false)` | Method | Renders the circle geometry using the provided shader. Determines drawing mode (line loop or points) based on `asPoints`. |
| `destroy()` | Method | Releases the associated WebGL buffers (`vertexBuffer` and `indexBuffer`) to prevent memory leaks. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The constructor generates the circle's vertices and indices based on a specified radius and segment count. The `draw` method binds these pre-generated buffers to the appropriate shader attributes and then executes the draw call, either as a line loop or as individual points.
- **Side Effects:** Interacts heavily with the WebGL context (`_gl`) by creating, binding, and deleting buffers, and by issuing draw commands.
- **Error Handling:** Checks if the provided `shader` object has a valid `_shaderProgram` before attempting to draw.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `omega-game-engine`
- **Internal:** None
