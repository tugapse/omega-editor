## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TerrainEditBehaviour | /editor/behaviours/scene-editor/terrain-edit.behaviour.ts |

This component is the primary controller responsible for managing all interactive terrain editing operations within the editor viewport. It handles input events (mouse clicks, dragging, wheel scrolling) and translates these user actions into specific modifications on the terrain geometry, such as sculpting, painting biomes, creating caves, or adding chunks. It manages the state of various terrain tools, ensuring that the correct visual feedback is rendered during interaction.

Architecturally, `TerrainEditBehaviour` acts as a high-level controller that mediates between user input and the underlying terrain data structures, specifically interacting with [TerrainBehaviour](/omega-game-engine/src/terrain-behaviour.ts) and [EditorService](/omega-game-engine/@editor/services/editor.service.ts). It utilizes helper functions like [freeCells](/editor/behaviours/scene-editor/terrain-edit.behaviour.ts) and [freeCellOnRay](/editor/behaviours/scene-editor/terrain-edit.behaviour.ts) to calculate interaction points, and it relies on [TerrainOverlay](/editor/behaviours/scene-editor/terrain-edit.behaviour.ts) for rendering the interactive elements.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `TerrainTool` | Type | Enumerates all available terrain editing modes: `SculptTool`, `'paint'`, `'erase'`, `'ramp'`, `'terrace'`, `'stamp'`, `'erode'`, `'cave'`, `'plants'`, `'chunks'`. |
| `ChunkToolState` | Interface | Holds the state for the chunk tool, including the current hover cell and functions to add chunks or paint biomes. |
| `FreeCell` | Interface | Defines a cell adjacent to existing terrain chunks, including its calculated mean height and boundary coordinates. |
| `PlantToolState` | Interface | Holds the state for plant painting, specifying the target `PlantChannel` and `PlantPaintMode`. |
| `CaveMode` | Type | Defines the operational mode for the cave tool: `'create'`, `'edit'`, `'pit'`, or `'fill'`. |
| `CaveToolState` | Interface | Manages the state of the cave tool, including the current `CaveDraft` and pit depth. |
| `TerrainToolState` | Interface | Aggregates all necessary state for terrain editing, including the active `TerrainBehaviour`, selected `TerrainTool`, and specific settings for each tool. |
| `TerrainEditBehaviour` | Class | The main class managing all terrain editing logic, handling input, state updates, and rendering overlays. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `updateEditor` method drives the behaviour, determining the active tool and executing the corresponding logic (`chunkTool`, `caveTool`, `rampTool`, or `brushTool`). Input handling is complex, involving raycasting against the terrain to find interaction points (`p`). The `brushTool` manages continuous strokes, while `chunkTool` handles discrete placement or biome painting. The `drawOverlay` method orchestrates the rendering of interactive elements (ramps, cave drafts, chunk outlines) onto a canvas context using projection logic from `TerrainOverlay`.
- **Side Effects:** The component heavily mutates external state: it calls methods on `TerrainBehaviour` instances to modify terrain geometry (e.g., `sculptAt`, `addPit`, `paintAt`). It also emits events via `EditorService` (e.g., `terrainHistoryChanged`) upon significant changes. It directly interacts with the `WebGL2RenderingContext` via `TerrainOverlay`.
- **Error Handling:** Fallbacks are present for null or undefined terrain/tool states, preventing crashes when no tool is active. The `freeCellOnRay` function explicitly checks for division by zero (`Math.abs(d[1]) < 1e-6`) to prevent errors during ray intersection checks.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `gl-matrix` (for `vec3`), `HTMLCanvasElement` (for event listeners).
- **Internal:** [omega-game-engine](/omega-game-engine/src/index.ts), [EditorService](/omega-game-engine/@editor/services/editor.service.ts), [Raycast](/editor/behaviours/scene-editor/raycast.ts), [TerrainOverlay](/editor/behaviours/scene-editor/terrain-overlay.ts).