## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| ScaleBoxHelper | [editor/behaviours/scene-editor/scale-box.helper.ts](/editor/behaviours/scene-editor/scale-box.helper.ts) |

This component is responsible for managing and rendering a standardized, centered cube geometry used as a visual aid for scaling operations within the scene editor. Its primary responsibility is to initialize the necessary WebGL buffers (vertex and index) for this cube and provide a method to draw it using a provided shader program.

It functions as a low-level rendering utility within the scene editor subsystem. It relies on the `omega-game-engine` for its shader definitions and context, integrating into the rendering pipeline managed by higher-level components like those found in [editor/behaviours/scene-editor/scale-box.helper.md](/editor/behaviours/scene-editor/scale-box.helper.md) when a scaling action is active.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ScaleBoxHelper` | Class | Manages the geometry and rendering of the scale box cube. Requires a `WebGL2RenderingContext` upon instantiation. |
| `draw(shader: Shader)` | Method | Renders the internal cube geometry using the provided `Shader` object. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `init` method hardcodes the vertices and indices for a unit cube and uploads this data to two distinct WebGL buffers (`positionBuffer` and `indexBuffer`). The `draw` method binds these buffers, retrieves the attribute location for position data from the shader, and issues a `gl.drawElements` call to render the 36 triangles that form the cube.
- **Side Effects:** Interacts heavily with the WebGL rendering context (`this.gl`), creating and manipulating GPU buffers, which constitutes a direct interaction with the graphics hardware state.
- **Error Handling:** The `draw` method includes checks to ensure the provided `shader` has a valid program (`shader._shaderProgram`) and that the position attribute location (`posLoc`) is valid (not -1) before attempting to render.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `omega-game-engine`
- **Internal:** None
