## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **NewTerrainDialog** | [src/editor/components/new-terrain-dialog/new-terrain-dialog.ts](/src/editor/components/new-terrain-dialog/new-terrain-dialog.ts) |

This component manages the user interface and logic for configuring the creation of a new flat terrain. It provides controls for setting parameters such as the size (chunks X and Z), block size, and resolution of the terrain. Its primary responsibility is to gather these configuration options from the user before finalizing the terrain generation request.

It functions as a dedicated UI component within the editor's workflow, utilizing the [TerrainDialogService](/editor/services/terrain-dialog.service.md) to interact with the broader application state regarding dialog requests and responses. It encapsulates the complex calculations derived from the user's input options.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `open` | Computed Signal | Indicates whether the terrain dialog is currently active/open based on the service request. |
| `options` | Signal | Holds the current set of `NewTerrainOptions` being configured by the user. |
| `chunkSizes` | Readonly Array | Provides the predefined array of possible chunk sizes for selection. |
| `resolutions` | Readonly Array | Provides the predefined array of possible resolutions for selection. |
| `maxSide` | Readonly Number | The maximum allowed side dimension for the new terrain. |
| `maxChunks` | Readonly Number | The maximum allowed number of chunks for the new terrain. |
| `width` | Computed Signal | Calculates the total width of the terrain based on chunk size and chunksX. |
| `depth` | Computed Signal | Calculates the total depth of the terrain based on chunk size and chunksZ. |
| `count` | Computed Signal | Calculates the total number of chunks in the terrain (chunksX * chunksZ). |
| `spacing` | Computed Signal | Calculates the spacing between terrain elements based on chunk size and resolution. |
| `heavy` | Computed Signal | Determines if the terrain is considered "heavy" based on a calculated metric involving chunk count and resolution. |
| `set(key: keyof NewTerrainOptions, e: Event)` | Method | Updates a specific option within `NewTerrainOptions` based on an input event, ensuring values are clamped. |
| `pick(x: number, z: number)` | Method | Sets the chunksX and chunksZ options based on grid coordinates provided by the user. |
| `range(n: number)` | Method | Generates an array of sequential numbers from 1 up to `n`. |
| `formatMetres(m: number)` | Method | Converts a numerical value in meters into a human-readable string format (e.g., "1.5 km" or "500 m"). |
| `create()` | Method | Finalizes the configuration and sends the processed `NewTerrainOptions` back to the dialog service as a response. |
| `cancel()` | Method | Aborts the configuration process and sends a null response back to the dialog service. |
| `onKey(e: KeyboardEvent)` | HostListener | Handles global keyboard events, specifically allowing Escape to cancel and Enter to create when focused on an input field. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes its state using `NEW_TERRAIN_DEFAULT` options. It uses an `effect` block to automatically read the current request from `TerrainDialogService` and populate the internal `options` signal if a request is active. Computed signals derive derived properties like `width`, `depth`, and `heavy` from the base `options` signal. User input modifies the `options` signal, which triggers recalculations in the computed signals.
- **Side Effects:** The component interacts with the external state managed by `TerrainDialogService` via `inject(TerrainDialogService)`. It calls `dialog.request()` to initiate state observation and `dialog.respond()` to communicate the final result or cancellation back to the service. It also listens to global keyboard events via `@HostListener`.
- **Error Handling:** The `set` method uses `clampNewTerrain` to ensure that any value entered by the user is validated and constrained according to the terrain factory rules before updating the state.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [TerrainDialogService](/editor/services/terrain-dialog.service.md), [NewTerrainOptions](/editor/scene/terrain-factory.md)