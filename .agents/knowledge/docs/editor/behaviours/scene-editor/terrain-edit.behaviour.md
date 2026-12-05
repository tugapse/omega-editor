## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TerrainEditBehaviour | /editor/behaviours/scene-editor/terrain-edit.behaviour.ts |

This component is the primary controller responsible for managing all interactive terrain editing tools within the application viewport. It handles the complex logic for sculpting, painting, stamping, eroding, and manipulating caves and vegetation on terrain objects. Its core responsibility is translating user input (mouse clicks, drags, and wheel events) into specific modifications on the terrain data structures.

It functions as a high-level service layer within the editor architecture. It relies heavily on the `EditorService` [editor/services/editor.service.md] to access the currently selected terrain and tool state. It coordinates rendering overlays, such as displaying active tool previews, cave drafts, and chunk selection outlines, ensuring that the scene remains responsive while editing is active.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `TerrainTool` | Type | Enumerates all available terrain manipulation tools: `SculptTool`, `'paint'`, `'erase'`, `'ramp'`, `'terrace'`, `'stamp'`, `'erode'`, `'cave'`, `'plants'`, `'chunks'`. |
| `ChunkToolState` | Interface | Defines the state for the chunk placement tool, including hover position and functions to add chunks or paint biomes. |
| `FreeCell` | Interface | Represents a potential location for a new terrain chunk, including its calculated mean height. |
| `PlantToolState` | Interface | Holds the state for vegetation painting, specifying the channel and paint mode. |
| `CaveMode` | Type | Defines the operational mode for the cave tool: `'create'`, `'edit'`, `'pit'`, or `'fill'`. |
| `CaveToolState` | Interface | Manages the state of the cave tool, including the current mode, the active `CaveDraft`, and a callback for state changes. |
| `TerrainToolState` | Interface | Aggregates the complete state required for terrain editing, including the active `TerrainBehaviour`, selected `TerrainTool`, brush settings, and specific states for caves, plants, and chunks. |
| `TerrainEditBehaviour` | Class | The main class managing the interaction loop, handling input, executing tool logic, and drawing overlays. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `updateEditor` method drives the component, determining which tool is active and executing the corresponding logic (`chunkTool`, `caveTool`, `rampTool`, or `brushTool`). Tool-specific methods calculate necessary geometric data (like `freeCells` or ray intersections) and apply modifications to the terrain object via methods on the `TerrainBehaviour`. The `drawOverlay` method is responsible for projecting 3D terrain features into 2D screen space for visualization.
- **Side Effects:** The component interacts heavily with the rendering context (`WebGL2RenderingContext`) to draw overlays. It calls methods on `TerrainBehaviour` instances which modify terrain data (e.g., `addPit`, `sculptAt`). It also emits events via `EditorService` to signal history changes.
- **Error Handling:** The component checks for null or undefined states for the active terrain or tool before proceeding with operations. The `freeCellOnRay` function explicitly handles cases where the ray direction is near-zero in the Y-axis.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- None

**Module Dependencies:**
- **Standard/External:** `gl-matrix`
- **Internal:** [editor/services/editor.service.md]
