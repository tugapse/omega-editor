## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| HeightmapTerrainDialog | /editor/components/heightmap-terrain-dialog/heightmap-terrain-dialog.ts |

This component manages the user interface for selecting, previewing, and configuring terrain data derived from a heightmap image. Its primary responsibility is to handle the asynchronous loading of heightmap files, calculate the resulting terrain chunk layout based on user options, and display a visual preview of this layout.

It functions as a specialized dialog component within the application's editor workflow. It interacts with the [TerrainDialogService](/editor/services/terrain-dialog.service.md) to initiate file requests and ultimately respond with the finalized terrain data structure, which is generated using logic from [TerrainFactory](/editor/scene/terrain-factory.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `HeightmapTerrainDialog` | Class | Manages the state and lifecycle of the heightmap selection dialog. |
| `open` | Computed Signal | Boolean indicating if the heightmap request is active. |
| `loaded` | Signal | Holds the `LoadedHeightmap` object once successfully loaded. |
| `options` | Signal | Holds the current configuration options for terrain generation (width, minHeight, maxHeight, smooth). |
| `error` | Signal | Stores any error message encountered during file loading. |
| `busy` | Signal | Boolean indicating if an asynchronous operation (like file loading) is in progress. |
| `plan` | Computed Signal | Returns the calculated terrain plan based on loaded heightmap and current options. |
| `depth` | Computed Signal | Returns the calculated depth (size * chunksZ) of the terrain plan. |
| `setNumber(key: 'width' | 'minHeight' | 'maxHeight', e: Event)` | Method | Updates a specific numerical option in the terrain configuration based on an input event. |
| `toggleSmooth()` | Method | Flips the boolean state of the `smooth` option in the terrain configuration. |
| `chooseFile()` | Method | Initiates the process to allow the user to select a heightmap file, loads it, and updates the component state. |
| `formatMetres(m: number): string` | Method | Converts a numerical distance (in meters) into a human-readable string format (km or m). |
| `create()` | Method | Finalizes the configuration and sends the resulting heightmap and options to the `TerrainDialogService`. |
| `cancel()` | Method | Closes the dialog and signals cancellation to the `TerrainDialogService`. |
| `onKey(e: KeyboardEvent)` | HostListener | Handles keyboard events on the document, allowing 'Escape' to cancel and 'Enter' to create. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component uses Angular Signals and Effects to reactively manage state. When a heightmap file is loaded, it generates a canvas image from the heightmap data using `heightmapToRgba`. It then uses `planHeightmapTerrain` to calculate the chunk layout based on user options, which is visualized by drawing the image and grid lines onto a preview canvas.
- **Side Effects:** Interacts with the network/filesystem implicitly via `pickHeightmapFile()` and `loadHeightmapFile()`. It also interacts with the external state managed by `TerrainDialogService` when `create()` or `cancel()` is called.
- **Error Handling:** Catches errors during file loading within `chooseFile()`, logging the error to the console and setting the `error` signal to inform the user.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `omega-game-engine` (for `heightmapToRgba`), `@angular/core` (for component lifecycle and signals).
- **Internal:** [TerrainFactory](/editor/scene/terrain-factory.md), [TerrainDialogService](/editor/services/terrain-dialog.service.md).
