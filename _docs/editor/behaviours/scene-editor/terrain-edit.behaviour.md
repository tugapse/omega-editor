## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TerrainEditBehaviour | /editor/behaviours/scene-editor/terrain-edit.behaviour.ts |

This component is responsible for managing all interactive editing capabilities applied to terrain objects within the scene editor. It handles complex user interactions such as sculpting, painting, stamping, eroding, creating caves, drawing ramps, and adding chunks to the terrain grid. Its primary responsibility is translating low-level input events (mouse clicks, wheel movements) into meaningful modifications on the terrain data structure.

It functions as a high-level controller within the editor architecture, orchestrating interactions between the user input system, the `EditorService` for state management, and the specific terrain behaviours like [TerrainBehaviour](/omega-game-engine/terrain-behaviour.md) and [TerrainCave](/omega-game-engine/terrain-cave.md). It ensures that terrain modifications are applied correctly and that visual feedback (overlays) is rendered during the editing process.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `TerrainTool` | Type | Defines the set of available terrain editing modes: `SculptTool`, `'paint'`, `'erase'`, `'ramp'`, `'terrace'`, `'stamp'`, `'erode'`, `'cave'`, `'plants'`, `'chunks'`. |
| `ChunkToolState` | Interface | Holds the state for the chunk tool, including the current hover position and a function to add a chunk at specific coordinates. |
| `FreeCell` | Interface | Represents a potential location for a new chunk, containing its coordinates and the calculated mean height of its surrounding terrain edges. |
| `freeCells` | Function | Calculates an array of `FreeCell` structures around a given [TerrainBehaviour](/omega-game-engine/terrain-behaviour.md) by checking its neighbors. |
| `freeCellOnRay` | Function | Determines which `FreeCell` a raycast intersects first, based on the cell's height. |
| `PlantToolState` | Interface | Holds the state for the plant tool, specifying the target `PlantChannel` and the painting `PlantPaintMode`. |
| `CaveMode` | Type | Defines the operational mode for the cave tool: `'create'`, `'edit'`, `'pit'`, or `'fill'`. |
| `CaveToolState` | Interface | Manages the state of the cave tool, including the current `CaveMode`, the active `CaveDraft`, and a callback for state changes. |
| `TerrainToolState` | Interface | Aggregates all necessary state information for terrain editing, including the target `TerrainBehaviour`, selected `TerrainTool`, brush settings, and specific tool states (`cave`, `plants`, `chunks`). |
| `BRUSH_SIZE_RANGE` | Constant | A tuple defining the minimum and maximum allowed radius for brush sizes. |
| `wheelBrushSize` | Function | Calculates the brush radius based on a starting radius and the number of wheel notches, constrained by `BRUSH_SIZE_RANGE`. |
| `MAX_CAVE_RADIUS` | Constant | The maximum radius allowed for cave digging operations. |
| `TerrainEditBehaviour` | Class | The main class managing the terrain editing loop, handling input, state updates, and rendering overlays. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `TerrainEditBehaviour` operates in a main loop (`updateEditor`) where it first determines the current tool state. Based on the tool, it executes specialized logic: `chunkTool` for grid placement, `caveTool` for cave manipulation (using `CaveDraftSpace` to map world/terrain coordinates), `rampTool` for drawing height transitions, or `brushTool` for continuous sculpting/painting. The `drawOverlay` method handles rendering visual feedback for active tools, projecting 3D geometry onto the 2D canvas using the `TerrainOverlay`.
- **Side Effects:** The component heavily mutates external state by calling methods on the `TerrainBehaviour` instance (e.g., `sculptAt`, `paintAt`, `addPit`). It also emits events via `editorService.terrainHistoryChanged` upon significant changes. It interacts with the canvas element to listen for wheel events and draws directly onto the `TerrainOverlay`.
- **Error Handling:** Fallbacks exist for null or undefined terrain objects, causing the editor to stop claiming the mouse and clearing active operations. In raycasting, checks are performed to prevent division by zero (e.g., `Math.max(vec3.length(d), 1e-9)`).

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix` (for `vec3`), `HTMLCanvasElement` (for event listeners).
- **Internal:** [omega-game-engine](/omega-game-engine/index.md) (for `vec3`, `Camera`, `Mouse`, `Keybord`, `TerrainBehaviour`, etc.), [@editor/services/editor.service](/editor/services/editor.service.md) (for `EditorService`), [./raycast](/editor/behaviours/scene-editor/raycast.ts) (for `Raycast`), [./terrain-overlay](/editor/behaviours/scene-editor/terrain-overlay.ts) (for `TerrainOverlay`).