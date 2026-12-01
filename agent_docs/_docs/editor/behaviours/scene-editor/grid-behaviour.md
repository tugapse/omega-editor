## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| EditorGridBehaviour | [src/editor/behaviours/scene-editor/grid-behaviour.ts](/src/editor/behaviours/scene-editor/grid-behaviour.ts) |

This component is responsible for rendering a visual grid overlay within the scene editor environment. Its primary function is to draw a set of horizontal and vertical lines that define a coordinate system or grid structure, providing visual aid for placement and alignment within the 3D scene.

It functions as a specialized `RendererBehaviour`, integrating into the rendering pipeline to draw elements after the main scene content has been drawn, specifically utilizing the `RenderLayer.POST_SCENE`. It manages its own rendering state, including shader setup and mesh initialization, to ensure the grid is drawn correctly according to its defined color and line width.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| EditorGridBehaviour | Class | Manages the rendering of the scene grid. Initializes rendering resources upon construction and overrides the `draw()` method to execute the rendering logic. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `EditorGridBehaviour` initializes by setting up a `Shader` using a `ColorMaterial` and configuring rendering properties like `dephMode` and `renderLayer`. The `draw()` method checks for initialization and then calls `drawHorizontalLines` and `drawVerticalLines` to render the grid lines. The line drawing functions iterate through specified counts to generate vertices (implicitly via `this.drawLine`) for the grid lines.
- **Side Effects:** Mutates external state by interacting with the underlying WebGL context (`this._gl.lineWidth(10.0)`), setting rendering states, and drawing geometry via the configured shader.
- **Error Handling:** Includes a guard clause in `draw()` to prevent execution if `this.shader?._shaderProgram` is null or if `this.active` is false. It also checks for `this._initialized` to ensure `initialize()` is called if necessary.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix`
- **Internal:** [omega-game-engine](/omega-game-engine.md)