## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TerrainOverlay | [src/editor/behaviours/scene-editor/terrain-overlay.ts](/src/editor/behaviours/scene-editor/terrain-overlay.ts) |

This component manages a transparent 2D canvas overlaid on the main viewport. Its primary responsibility is to provide a drawing surface for visual aids related to terrain editing, such as displaying a ramp being dragged or nodes associated with a cave draft, allowing mouse interaction to pass through the overlay. It handles the complex projection of 3D world points into 2D screen coordinates for rendering on this overlay.

Architecturally, `TerrainOverlay` functions as a specialized UI rendering service within the scene editor. It interfaces directly with the rendering context (`WebGL2RenderingContext`) and relies on global state from `omega-game-engine` (specifically `Camera` and `CanvasViewport`) to correctly transform world coordinates into the canvas's pixel space.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `TerrainOverlay` | Class | Manages the overlay canvas, context, and projection matrix for terrain drawing. |
| `begin()` | Method | Initializes or updates the overlay canvas size and context, performing necessary matrix transformations and clearing the canvas for the current frame. Returns the 2D rendering context or null if the viewport is unavailable. |
| `pixelScale` | Getter | Returns the ratio of canvas pixels to renderer pixels, useful for accurate line width calculations. |
| `project(p: ArrayLike<number>): [number, number] | null` | Projects a 3D world point (`p`) into 2D screen coordinates relative to the renderer's pixel space, returning null if the point is behind the camera. |
| `destroy()` | Method | Removes the overlay canvas element from the document body and cleans up internal references. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `begin()` method dynamically adjusts the overlay canvas dimensions to match the viewport's bounding box, accounting for device pixel ratio. It calculates a combined view-projection matrix (`this.viewProj`) from the main camera's matrices. The `project` method uses `vec4.transformMat4` with this matrix to transform the input world point and then performs perspective division and scaling to map the result into the canvas's pixel coordinates.
- **Side Effects:** Mutates the global DOM state by creating and appending an `HTMLCanvasElement` to `document.body` in the constructor/`begin()` method. It also mutates the internal state (`this.canvas`, `this.ctx`).
- **Error Handling:** The `begin()` method checks for the existence of `target?.getBoundingClientRect` before proceeding, returning `null` if the necessary DOM element information is unavailable.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix`, `omega-game-engine`
- **Internal:** None found in MANIFEST.