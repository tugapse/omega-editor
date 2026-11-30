## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| PlanarQuadHelper | [src/editor/behaviours/scene-editor/planar-quad.helper.ts](/src/editor/behaviours/scene-editor/planar-quad.helper.ts) |

This component is responsible for managing the geometry and rendering logic for a specific, predefined L-shaped quad bracket shape. It encapsulates the creation and storage of vertex and index buffer data necessary to draw this shape using WebGL2. Its primary responsibility is to provide a reusable, optimized mechanism for rendering this specific geometric primitive within the scene editor context.

This class functions as a low-level rendering utility within the scene editor subsystem. It relies on a provided `WebGL2RenderingContext` to initialize its buffers and exposes a `draw` method that accepts a `Shader` instance, allowing it to integrate the geometry into the rendering pipeline managed by the engine, likely interacting with components like [Shader](/omega-game-engine.md) for rendering context.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| PlanarQuadHelper | Class | Manages the geometry data for a planar L-shaped quad bracket, initializing buffers upon construction and providing a method to draw the geometry using a provided shader. |
| draw | Method | Renders the stored L-shaped quad using the provided `Shader` instance. It retrieves the position attribute location from the shader's program and executes the draw call. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `init` method hardcodes the vertex data (12 vertices defining the L-shape) and index data (12 indices forming triangles). These arrays are used to create and populate `WebGLBuffer` objects for both vertex positions (`positionBuffer`) and element indices (`indexBuffer`). The `draw` method binds these buffers, sets up the vertex attribute pointer for position data, and calls `gl.drawElements` to render the geometry.
- **Side Effects:** Interacts heavily with the WebGL2 context (`this.gl`) by creating, binding, and buffering data to GPU memory, which constitutes mutation of external, hardware-accelerated state.
- **Error Handling:** The `draw` method includes checks to ensure the provided `shader` has a valid `_shaderProgram` and that the position attribute location (`posLoc`) is not -1 before proceeding with rendering.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix` (for `mat4`, `vec3`), `omega-game-engine` (for `Shader`, `ShaderUniformsEnum`).
- **Internal:** None found in the MANIFEST.