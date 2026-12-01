## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TorusHelper | [src/editor/behaviours/scene-editor/torus.helper.ts](/src/editor/behaviours/scene-editor/torus.helper.ts) |

This component is responsible for generating and managing the geometric data required to render a torus shape using WebGL2. It handles the complex mathematical generation of vertices and indices based on specified radii and segment counts, storing this data efficiently in GPU buffers.

TorusHelper acts as a specialized geometry utility within the scene editor's rendering pipeline. It provides the necessary mesh data structure, which is then consumed by rendering logic that utilizes shaders imported from `omega-game-engine` to draw the object via the `draw` method.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| TorusHelper | Class | Manages the creation, storage, and rendering of a torus mesh. Requires a `WebGL2RenderingContext` upon instantiation. |
| draw | Method | Renders the torus geometry using the provided `Shader` object, binding the stored vertex and index buffers to the active shader program. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `init` method calculates the 3D coordinates for vertices and the corresponding triangle indices by iterating over toroidal and radial segments. These arrays are then uploaded to dedicated `WebGLBuffer` objects (`positionBuffer` and `indexBuffer`) using `gl.bufferData`. The `draw` method binds these buffers and executes `gl.drawElements` to render the geometry.
- **Side Effects:** Interacts heavily with the WebGL context (`this.gl`) by creating, binding, and populating GPU buffers.
- **Error Handling:** The `draw` method includes checks to ensure the provided `shader` has a valid `_shaderProgram` and that the attribute location for `ShaderUniformsEnum.A_POSITION` is valid (`!== -1`) before attempting rendering operations.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `omega-game-engine`
- **Internal:** None