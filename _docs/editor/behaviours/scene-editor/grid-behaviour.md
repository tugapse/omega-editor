## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| EditorGridBehaviour | [src/editor/behaviours/scene-editor/grid-behaviour.ts](/src/editor/behaviours/scene-editor/grid-behaviour.ts) |

This component is responsible for rendering a visual grid overlay within the scene editor environment. Its primary responsibility is to draw a set of horizontal and vertical lines across the rendering space, providing a spatial reference system for users manipulating entities or objects in the scene.

It functions as a specialized `RendererBehaviour`, integrating into the rendering pipeline to draw its grid lines at a specific layer, ensuring it appears correctly relative to the main scene geometry. It relies on engine primitives like `Mesh`, `Shader`, and `Color` to execute its drawing logic.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| EditorGridBehaviour | Class | Manages the creation and rendering of the scene grid. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `EditorGridBehaviour` initializes by setting up a `ColorMaterial` and a `Shader`. The `draw()` method is the execution point, which checks if the behaviour is active and then calls `drawHorizontalLines` and `drawVerticalLines` to render the grid structure using the configured shader. The line drawing methods iterate over a defined count to calculate start and end points (`Vector3`) and call the internal `drawLine` method.
- **Side Effects:** Mutates the internal state of the `RendererBehaviour` (setting `renderLayer`, `dephMode`, etc.) and interacts with the WebGL context (`this._gl.lineWidth(10.0)`).
- **Error Handling:** Includes a guard clause in `draw()` to prevent execution if `this.shader?._shaderProgram` is null or if `this.active` is false. It also checks for `this._initialized` to ensure `initialize()` is called if necessary.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix`
- **Internal:** [omega-game-engine](/omega-game-engine.md)