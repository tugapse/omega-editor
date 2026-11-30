## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **HeightmapTerrainDialog** | [editor/components/heightmap-terrain-dialog/heightmap-terrain-dialog.ts](/editor/components/heightmap-terrain-dialog/heightmap-terrain-dialog.ts) |

This component manages the user interface and logic for configuring and previewing terrain generated from a heightmap image. Its primary responsibility is to allow users to load a heightmap file, adjust parameters like width, height scaling, and smoothing, and visualize the resulting terrain chunk layout before finalizing the terrain definition.

It functions as a specialized UI component within the editor's workflow, interacting with the [TerrainDialogService](/editor/services/terrain-dialog.service.md) to initiate file requests and respond with the final terrain data. It heavily relies on functions from the [TerrainFactory](/editor/scene/terrain-factory.md) to perform the actual terrain planning based on the loaded heightmap data.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `open` | Computed Signal | Boolean indicating if the heightmap request dialog is currently active. |
| `loaded` | Signal | Holds the `LoadedHeightmap` object once a file has been successfully loaded. |
| `options` | Signal | Holds the current configuration parameters for terrain generation (`HeightmapTerrainOptions`). |
| `error` | Signal | Stores any error message encountered during file loading or processing. |
| `busy` | Signal | Boolean indicating if an asynchronous operation (like file loading) is in progress. |
| `plan` | Computed Signal | Returns the result of terrain planning (`planHeightmapTerrain`) based on the currently loaded heightmap and options. |
| `depth` | Computed Signal | Calculates the total depth (size * chunksZ) of the planned terrain. |
| `setNumber` | Method | Updates a specific terrain option (width, minHeight, maxHeight) based on an input event. |
| `toggleSmooth` | Method | Flips the boolean value of the `smooth` option. |
| `chooseFile` | Method | Triggers the file selection process using `pickHeightmapFile` and loads the data using `loadHeightmapFile`. |
| `formatMetres` | Method | Converts a raw meter value into a human-readable string format (km or m). |
| `create` | Method | Finalizes the configuration and sends the resulting terrain data to the [TerrainDialogService](/editor/services/terrain-dialog.service.md). |
| `cancel` | Method | Discards the current configuration and signals cancellation via the [TerrainDialogService](/editor/services/terrain-dialog.service.md). |
| `onKey` | HostListener | Handles global keyboard events, specifically allowing 'Escape' to cancel and 'Enter' to create. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component uses Angular signals and effects to reactively manage state changes. When a heightmap is loaded, it first renders the raw heightmap data onto an internal canvas (`this.picture`). Subsequently, it uses the `plan` computed property to determine the required chunk dimensions, and the `draw` effect uses these dimensions to scale and draw the preview image onto the main canvas, overlaying grid lines based on the chunk structure.
- **Side Effects:** The component interacts with the filesystem via `pickHeightmapFile` and `loadHeightmapFile` (which handle file I/O). It also communicates state changes externally by calling methods on the injected [TerrainDialogService](/editor/services/terrain-dialog.service.md).
- **Error Handling:** File loading errors are caught in `chooseFile`, logged to the console, and reported to the user via the `error` signal. The component checks for `null` values for `loaded` or `plan` before attempting to draw or create terrain.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `omega-game-engine`
- **Internal:** [TerrainDialogService](/editor/services/terrain-dialog.service.md), [TerrainFactory](/editor/scene/terrain-factory.md)