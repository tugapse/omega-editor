## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TerrainOverlay | /editor/behaviours/scene-editor/terrain-overlay.ts |

This component manages a transparent 2D canvas overlaid on the main viewport. Its primary responsibility is to provide a drawing surface for visual feedback related to terrain editing tools, such as displaying a ramp being dragged or nodes for a cave draft, while allowing mouse input to pass through the overlay. It handles the projection of 3D world coordinates into 2D screen coordinates for drawing purposes.

This class functions as a specialized UI overlay service within the editor's scene editing workflow. It interacts heavily with the rendering context (`WebGL2RenderingContext`) and camera state from [omega-game-engine](/omega-game-engine.md) to correctly map world space to screen space. It maintains a static registry (`TerrainOverlay.live`) to allow for bulk cleanup when the viewport is removed.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| TerrainOverlay | Class | Manages the canvas overlay for terrain drawing. |
| TerrainOverlay.releaseAll | Static Method | Iterates over all active `TerrainOverlay` instances and calls `release()` on each. |
| TerrainOverlay.begin | Method | Initializes or updates the overlay canvas, synchronizes its size with the viewport, and returns the 2D rendering context for drawing. |
| TerrainOverlay.pixelScale | Getter | Returns the ratio of canvas pixels to renderer pixels, useful for accurate line width scaling. |
| TerrainOverlay.project | Method | Projects a world point (in renderer's pixels) into 2D screen coordinates, returning null if the point is behind the camera. |
| TerrainOverlay.release | Method | Removes the overlay canvas from the DOM and clears its context references. |
| TerrainOverlay.destroy | Method | Releases the canvas and removes the instance from the static `live` set. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `begin()` method dynamically creates and styles the overlay canvas, positioning it relative to the viewport. It calculates the necessary scaling factors based on the device pixel ratio and viewport dimensions. It then uses the camera's projection and view matrices (derived from [Camera](/omega-game-engine.md)) to calculate the combined view-projection matrix (`this.viewProj`). The `project()` method uses this matrix to transform a world point and performs perspective division to map it to screen coordinates.
- **Side Effects:** Mutates the global DOM state by creating, appending, and removing the `HTMLCanvasElement` to `document.body`. It interacts with the `WebGL2RenderingContext` provided during construction.
- **Error Handling:** The `begin()` method checks if the target canvas element is connected to the document. If not, it calls `release()` and returns `null`, effectively disabling drawing for that frame.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix` (for `mat4`, `vec4`), `omega-game-engine` (for `Camera`, `CanvasViewport`).
- **Internal:** None.