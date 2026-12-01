## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| ScaleBoxHelper | [src/editor/behaviours/scene-editor/scale-box.helper.ts](/src/editor/behaviours/scene-editor/scale-box.helper.ts) |

This component is responsible for managing and rendering a fixed, centered 3D cube geometry used as a visual bounding box or scale indicator within the scene editor. Its primary responsibility is to initialize the necessary WebGL buffers (vertex and index buffers) containing the cube's geometry data upon instantiation.

It functions as a low-level rendering utility, encapsulating the geometry setup and the drawing logic for the scale box. It integrates into the scene editor's rendering pipeline, specifically requiring a `WebGL2RenderingContext` for initialization and a `Shader` object to execute the drawing commands during the rendering phase.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| ScaleBoxHelper | Class | Manages the geometry and rendering of a standardized 3D scale box. |
| draw | Method | Renders the stored cube geometry using the provided `Shader` object, binding the necessary vertex and index buffers. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `init` method populates two buffers: one for 12 vertices defining the cube's positions (`positionBuffer`) and another for 36 indices defining the triangles (`indexBuffer`). The `draw` method retrieves the attribute location for the position data from the provided shader and then executes `gl.drawElements` using the stored buffers.
- **Side Effects:** Interacts heavily with the WebGL context (`this.gl`) to create, bind, and populate GPU buffers.
- **Error Handling:** The `draw` method includes checks to ensure the provided `shader` has a valid `_shaderProgram` and that the position attribute location (`posLoc`) is valid (not -1) before attempting to draw.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `omega-game-engine`
- **Internal:** [Shader](/omega-game-engine/Shader.md), [ShaderUniformsEnum](/omega-game-engine/ShaderUniformsEnum.md)