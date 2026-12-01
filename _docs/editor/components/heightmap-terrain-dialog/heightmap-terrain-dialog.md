## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| HeightmapTerrainDialog | [editor/components/heightmap-terrain-dialog/heightmap-terrain-dialog.ts](/editor/components/heightmap-terrain-dialog/heightmap-terrain-dialog.ts) |

This component manages the user interface for configuring and previewing terrain generated from a heightmap image. Its primary responsibility is to handle the loading of heightmap files, allow users to adjust terrain generation parameters (like width, min/max height, and smoothing), and render a visual preview of the resulting terrain chunks.

Architecturally, `HeightmapTerrainDialog` acts as a presentation layer component within the editor's terrain creation workflow. It interacts heavily with the [TerrainDialogService](/editor/services/terrain-dialog.service.md) to manage the lifecycle of the dialog, and utilizes functions from [TerrainFactory](/editor/scene/terrain-factory.md) to perform the actual terrain planning and data processing.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `HeightmapTerrainDialog` | Class | Manages the state and UI logic for heightmap terrain configuration. |
| `open` | Computed Signal | Boolean indicating if the heightmap request is active. |
| `loaded` | Signal | Holds the `LoadedHeightmap` object once successfully loaded. |
| `options` | Signal | Holds the current `HeightmapTerrainOptions` used for generation. |
| `error` | Signal | Stores any error message encountered during file loading. |
| `busy` | Signal | Boolean indicating if an asynchronous operation (like file loading) is in progress. |
| `plan` | Computed Signal | Returns the terrain plan generated from the loaded heightmap and current options. |
| `depth` | Computed Signal | Calculates the total depth (size * chunksZ) of the planned terrain. |
| `setNumber` | Method | Updates a specific numeric option (`width`, `minHeight`, or `maxHeight`) based on an input event. |
| `toggleSmooth` | Method | Flips the boolean state of the `smooth` option. |
| `chooseFile` | Method | Initiates the asynchronous process to select and load a heightmap file. |
| `create` | Method | Finalizes the configuration and sends the terrain data and options to the dialog service. |
| `cancel` | Method | Closes the dialog without applying changes. |
| `onKey` | HostListener | Handles keyboard events, specifically allowing 'Escape' to cancel and 'Enter' to create. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component uses Angular Signals and Effects to reactively manage state. When a heightmap request is received via `TerrainDialogService`, it initializes the component's state. The `effect` hooks automatically trigger canvas drawing (`draw`) whenever the loaded heightmap or the terrain plan changes. The `draw` method calculates the necessary canvas dimensions based on the terrain plan's aspect ratio and renders the heightmap image onto the canvas, overlaying grid lines based on the chunk structure.
- **Side Effects:** The component interacts with the filesystem indirectly via `pickHeightmapFile()` and `loadHeightmapFile()`, which handle file I/O. It also interacts with the external state managed by `TerrainDialogService` via `dialog.respondHeightmap()`.
- **Error Handling:** File loading errors are caught in `chooseFile()`, logged to the console, and stored in the `error` signal for UI display.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `omega-game-engine`
- **Internal:** [TerrainFactory](/editor/scene/terrain-factory.md), [TerrainDialogService](/editor/services/terrain-dialog.service.md)