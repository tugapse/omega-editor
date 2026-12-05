## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TerrainOverlay | [editor/behaviours/scene-editor/terrain-overlay.ts](/editor/behaviours/scene-editor/terrain-overlay.ts) |

This component is responsible for rendering a 2D canvas overlay on top of the main scene viewport. Its primary function is to provide a drawing surface for terrain tools, such as visualizing a ramp being dragged or displaying nodes for a cave draft, while ensuring that the overlay itself does not obstruct mouse interaction with the underlying scene. It handles the complex projection of 3D world points into 2D screen coordinates for drawing purposes.

The `TerrainOverlay` acts as a specialized rendering utility within the scene editing workflow. It integrates with the main rendering pipeline by utilizing the current camera's projection and view matrices to correctly map world coordinates to the canvas pixels. It relies on global state management via `TerrainOverlay.live` to manage the lifecycle of all active overlays, fitting into the application's visualization and interaction layer, separate from core scene data managed by components like [main.md](/main.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `TerrainOverlay` | Class | Manages the lifecycle and rendering of the overlay canvas. |
| `TerrainOverlay.live` | Static Set | A collection holding all active `TerrainOverlay` instances for global management. |
| `TerrainOverlay.releaseAll()` | Static Method | Iterates through all active overlays and calls their `release()` method to remove the canvas from the DOM. |
| `TerrainOverlay.begin()` | Method | Initializes or updates the overlay canvas dimensions and context for the current frame, returning the 2D rendering context or `null` if the viewport is inactive. |
| `TerrainOverlay.pixelScale` | Getter | Returns the ratio of canvas pixels to renderer pixels, useful for scaling drawing operations. |
| `TerrainOverlay.project(p)` | Method | Projects a given world point (array-like) into 2D screen coordinates relative to the renderer's pixel space, returning `null` if the point is behind the camera. |
| `TerrainOverlay.release()` | Method | Removes the overlay canvas from the document body and clears its context references. |
| `TerrainOverlay.destroy()` | Method | Releases the canvas and removes the instance from the static `live` set. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes a fixed-position canvas element and sets its dimensions to match the viewport's bounding box, accounting for device pixel ratio. It calculates the combined view-projection matrix using `gl-matrix` and `Camera.mainCamera` to perform perspective projection. The `project` method uses matrix multiplication (`vec4.transformMat4`) to transform world coordinates into clip space, followed by perspective division and scaling to fit the renderer's pixel dimensions.
- **Side Effects:** The code explicitly interacts with the DOM by creating, appending, and removing an `HTMLCanvasElement` to `document.body`. It also reads viewport dimensions from the DOM element's `getBoundingClientRect()`.
- **Error Handling:** The `begin()` method checks if the target canvas element is connected to the document (`target.isConnected`) and releases itself if it is not, preventing rendering attempts on detached elements.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix`, `omega-game-engine`
- **Internal:** None
