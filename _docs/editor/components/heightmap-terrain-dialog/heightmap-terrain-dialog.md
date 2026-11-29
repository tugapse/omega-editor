## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **HeightmapTerrainDialog** | [editor/components/heightmap-terrain-dialog/heightmap-terrain-dialog.ts](/editor/components/heightmap-terrain-dialog/heightmap-terrain-dialog.ts) |

This component manages the user interface and logic for configuring and previewing terrain data derived from a heightmap image. Its primary responsibility is to allow users to select a heightmap file, adjust terrain generation parameters (like width, min/max height, and smoothing), and visualize how the terrain chunks would look based on the input data.

It functions as a specialized UI component within the editor's workflow, coordinating between user input, terrain processing logic found in [HeightmapTerrainOptions](/editor/scene/terrain-factory.md) and [LoadedHeightmap](/editor/scene/terrain-factory.md), and communicating the final configuration back to the main editor via [TerrainDialogService](/editor/services/terrain-dialog.service.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `open` | computed | A signal indicating whether the heightmap request is active (i.e., a heightmap file has been requested). |
| `loaded` | signal | Holds the currently loaded `LoadedHeightmap` object, or null if none is loaded. |
| `options` | signal | Holds the current `HeightmapTerrainOptions` used for terrain generation. |
| `error` | signal | Holds any error message encountered during file loading or processing. |
| `busy` | signal | A boolean signal indicating if an asynchronous operation (like file loading) is currently in progress. |
| `plan` | computed | Returns the result of planning the terrain based on the loaded heightmap and current options, or null. |
| `depth` | computed | Calculates the total depth (size * chunksZ) of the planned terrain. |
| `setNumber` | Method | Updates a specific numerical option (`width`, `minHeight`, or `maxHeight`) based on an input event. |
| `toggleSmooth` | Method | Flips the boolean value of the `smooth` option. |
| `chooseFile` | Method | Prompts the user to select a heightmap file, loads it, and updates the component state. |
| `formatMetres` | Method | Converts a raw distance measurement (in meters) into a human-readable string format (km or m). |
| `create` | Method | Finalizes the configuration and sends the processed terrain data to the `TerrainDialogService`. |
| `cancel` | Method | Discards the current configuration and signals cancellation to the `TerrainDialogService`. |
| `onKey` | HostListener | Handles global keyboard events, specifically allowing 'Escape' to cancel and 'Enter' to create the terrain. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component uses Angular signals (`computed`, `signal`, `effect`) to manage reactive state. The `constructor` sets up two primary effects: one to synchronize state when a heightmap request is received from `TerrainDialogService`, and another to trigger a redraw whenever the canvas element, loaded heightmap, or terrain plan changes. The `setLoaded` method converts the raw heightmap data into an `ImageData` object on a hidden canvas (`this.picture`) for rendering. The `draw` method calculates the necessary canvas dimensions based on the terrain plan's aspect ratio and draws the heightmap image, overlaying grid lines corresponding to the calculated terrain chunks.
- **Side Effects:** The component interacts with the filesystem/user via `pickHeightmapFile()` and performs asynchronous loading via `loadHeightmapFile()`. It mutates external state by calling methods on `TerrainDialogService` (`dialog.respondHeightmap`).
- **Error Handling:** File loading errors are caught in `chooseFile()`, logged to the console, and stored in the `error` signal, which is then displayed to the user.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `omega-game-engine`
- **Internal:** [HeightmapTerrainOptions](/editor/scene/terrain-factory.md), [LoadedHeightmap](/editor/scene/terrain-factory.md), [loadHeightmapFile](/editor/scene/terrain-factory.md), [pickHeightmapFile](/editor/scene/terrain-factory.md), [planHeightmapTerrain](/editor/scene/terrain-factory.md), [TerrainDialogService](/editor/services/terrain-dialog.service.md)