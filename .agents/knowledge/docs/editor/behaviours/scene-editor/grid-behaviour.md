## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| EditorGridBehaviour | [editor/behaviours/scene-editor/grid-behaviour.ts](/editor/behaviours/scene-editor/grid-behaviour.ts) |

This component is responsible for rendering a visual grid overlay within the scene editor environment. Its primary function is to draw a set of intersecting horizontal and vertical lines across the rendering space, providing a spatial reference framework for users interacting with the editor.

It functions as a specialized `RendererBehaviour`, meaning it hooks into the rendering pipeline to execute its drawing logic. It fits into the application's visual utility layer, providing a persistent, non-interactive graphical aid that overlays the main scene content, specifically rendering in the `POST_SCENE` layer.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `EditorGridBehaviour` | Class | Manages the creation and rendering of the editor grid. Initializes shaders and meshes upon construction. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `EditorGridBehaviour` initializes itself by setting up a `Shader` using a `ColorMaterial`. The `draw()` method is the primary execution point, which calls `drawHorizontalLines` and `drawVerticalLines` to iterate over a defined count (defaulting to 10) and draw lines using the internal `drawLine` method.
- **Side Effects:** Interacts with the WebGL context (`this._gl`) for drawing operations, initializes and uses shaders, and sets rendering properties (`this.renderLayer`).
- **Error Handling:** Checks if `this.shader?._shaderProgram` and `this.active` are truthy before drawing; if not, it returns early. It also checks for `this._initialized` to ensure `initialize()` is called only once.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix`
- **Internal:** [omega-game-engine](/omega-game-engine.md)
