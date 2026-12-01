## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TerrainEditBehaviour | /editor/behaviours/scene-editor/terrain-edit.behaviour.ts |

This component is responsible for managing all interactive editing behaviors related to terrain within the scene editor. It handles complex user interactions such as sculpting, painting, stamping, eroding, creating caves, and adding chunks to the terrain mesh. Its primary responsibility is translating user input (mouse clicks, drags, wheel events) into specific modifications applied to a [TerrainBehaviour](/omega-game-engine/terrain-behaviour.md).

It functions as a high-level controller within the editor's interaction layer. It coordinates between the user input system (via [Mouse](/omega-game-engine/mouse.md) and [Keybord](/omega-game-engine/keyboard.md)), the rendering system (using [WebGL2RenderingContext](/omega-game-engine/webgl2renderingcontext.md) and [TerrainOverlay](/editor/behaviours/scene-editor/terrain-overlay.md)), and the core terrain data structures managed by [EditorService](/editor/services/editor.service.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `TerrainTool` | Type | Defines the set of available terrain editing modes: `SculptTool`, `'paint'`, `'erase'`, `'ramp'`, `'terrace'`, `'stamp'`, `'erode'`, `'cave'`, `'plants'`, `'chunks'`. |
| `ChunkToolState` | Interface | Holds the state for the chunk tool, including hover coordinates, a function to add a chunk, and an optional function to paint a biome. |
| `FreeCell` | Interface | Represents a single free cell adjacent to existing terrain chunks, containing its coordinates and boundary dimensions. |
| `freeCells` | Function | Calculates and returns an array of `FreeCell` objects surrounding a given [TerrainBehaviour](/omega-game-engine/terrain-behaviour.md). |
| `freeCellOnRay` | Function | Determines the first `FreeCell` intersected by a ray originating from a point, considering the cell's height. |
| `PlantToolState` | Interface | Holds the state for the plant tool, specifying the target `PlantChannel` and the painting `PlantPaintMode`. |
| `CaveMode` | Type | Defines the operational mode for the cave tool: `'create'`, `'edit'`, `'pit'`, or `'fill'`. |
| `CaveToolState` | Interface | Manages the state of the cave tool, including its current `CaveMode`, the active `CaveDraft`, pit depth, and a callback for state changes. |
| `TerrainToolState` | Interface | Aggregates all necessary state for terrain editing, including the active [TerrainBehaviour](/omega-game-engine/terrain-behaviour.md), the selected `TerrainTool`, brush settings, and specific tool states (cave, plants, chunks). |
| `BRUSH_SIZE_RANGE` | Constant | A tuple defining the minimum and maximum allowed brush radii for terrain tools. |
| `wheelBrushSize` | Function | Calculates the resulting brush size based on a current radius and the number of wheel notches applied. |
| `TerrainEditBehaviour` | Class | The main class managing terrain editing interactions. It handles input processing, state updates, and rendering overlays for various terrain tools. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `updateEditor` method serves as the main loop driver, determining which specialized tool logic (`chunkTool`, `caveTool`, `rampTool`, or `brushTool`) to execute based on the current `TerrainToolState`. The `brushTool` handles continuous strokes, while `chunkTool` and `caveTool` manage discrete interactions like placement or node manipulation. Rendering is handled by `drawOverlay`, which projects terrain features (like cell outlines or cave nodes) onto the 2D canvas using the [TerrainOverlay](/editor/behaviours/scene-editor/terrain-overlay.md).
- **Side Effects:** The component heavily mutates external state: it calls methods on the active [TerrainBehaviour](/omega-game-engine/terrain-behaviour.md) to modify terrain geometry (e.g., `sculptAt`, `addPit`), emits events via [EditorService](/editor/services/editor.service.md) (e.g., `terrainHistoryChanged`), and manipulates the canvas context via the [TerrainOverlay](/editor/behaviours/scene-editor/terrain-overlay.md).
- **Error Handling:** The code includes checks for null or undefined states (e.g., `s` or `p` being null) to prevent runtime errors during input processing. For raycasting, it checks if the ray hits any cells or if the ray direction is near zero to avoid division by zero.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix` (for `vec3`), `HTMLCanvasElement` (for event listeners).
- **Internal:** [omega-game-engine](/omega-game-engine/terrain-behaviour.md), [omega-game-engine](/omega-game-engine/camera.md), [omega-game-engine](/omega-game-engine/mouse.md), [omega-game-engine](/omega-game-engine/keyboard.md), [omega-game-engine](/omega-game-engine/terrain-overlay.md), [omega-game-engine](/omega-game-engine/cave-draft.md), [omega-game-engine](/omega-game-engine/terrain-outcrops-behaviour.md), [omega-game-engine](/omega-game-engine/terrain-pebbles-behaviour.md), [omega-game-engine](/omega-game-engine/terrain-grass-behaviour.md), [omega-game-engine](/omega-game-engine/terrain-vegetation-behaviour.md), [@editor/services/editor.service.md](/editor/services/editor.service.md).