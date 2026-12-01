## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| NewTerrainDialog | [src/editor/components/new-terrain-dialog/new-terrain-dialog.ts](/src/editor/components/new-terrain-dialog/new-terrain-dialog.ts) |

This component is responsible for presenting a user interface dialog that allows the user to configure the parameters for creating a new flat terrain. It manages the state of these configuration options, such as chunk size, resolution, and the dimensions (X and Z) of the terrain grid.

Architecturally, `NewTerrainDialog` acts as a presentation layer component. It utilizes the `TerrainDialogService` to interact with the application's dialog flow—requesting initial options and responding with the final configuration upon user confirmation. It relies on constants and types defined in [src/editor/scene/terrain-factory.ts](/src/editor/scene/terrain-factory.ts) to enforce valid terrain parameters.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `NewTerrainDialog` | Class | Manages the state and presentation logic for defining new terrain parameters. |
| `open` | Computed Signal | Boolean indicating whether the dialog is currently active/open. |
| `options` | Signal | Holds the current set of `NewTerrainOptions` being configured by the user. |
| `chunkSizes` | Readonly | Array containing predefined chunk sizes for selection. |
| `resolutions` | Readonly | Array containing predefined resolutions for selection. |
| `maxSide` | Readonly | The maximum allowed side dimension for the terrain. |
| `maxChunks` | Readonly | The maximum allowed number of chunks for the terrain. |
| `width` | Computed Signal | Calculates the total width of the terrain based on chunk size and chunksX. |
| `depth` | Computed Signal | Calculates the total depth of the terrain based on chunk size and chunksZ. |
| `count` | Computed Signal | Calculates the total number of chunks in the terrain grid. |
| `spacing` | Computed Signal | Calculates the spacing between chunks based on chunk size and resolution. |
| `heavy` | Computed Signal | Determines if the terrain is considered "heavy" based on chunk count and resolution. |
| `set(key: keyof NewTerrainOptions, e: Event): void` | Method | Updates the `options` signal by applying a new value derived from an input event, ensuring the value is clamped. |
| `pick(x: number, z: number): void` | Method | Updates the `options` signal by setting the X and Z chunk counts based on grid picker coordinates. |
| `range(n: number): number[]` | Method | Generates an array of sequential numbers from 1 up to `n`. |
| `formatMetres(m: number): string` | Method | Converts a raw meter value into a human-readable string, displaying kilometers if the value is 1000 or greater. |
| `create(): void` | Method | Finalizes the configuration by calling `dialog.respond` with the clamped current options. |
| `cancel(): void` | Method | Closes the dialog by calling `dialog.respond` with `null`. |
| `onKey(e: KeyboardEvent): void` | Method | Handles global keyboard events, allowing the user to cancel (Escape) or confirm (Enter) the dialog. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes its state using `NEW_TERRAIN_DEFAULT` and listens to the `TerrainDialogService` via an `effect` to populate its options when the dialog is requested. Computed signals derive derived properties like total width, depth, and terrain "heaviness" from the core `options` signal. User input modifies the `options` signal, which triggers recalculations across all derived signals.
- **Side Effects:** The component interacts with the external state managed by `TerrainDialogService` by calling `dialog.request()` (to receive input) and `dialog.respond()` (to submit results). It also listens to global keyboard events via `@HostListener`.
- **Error Handling:** The `set` method uses `clampNewTerrain` to ensure that any input value is within valid bounds before updating the state. The `onKey` listener prevents default browser behavior for 'Escape' and 'Enter' keys when performing dialog actions.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [src/editor/scene/terrain-factory.ts](/src/editor/scene/terrain-factory.ts), [src/editor/services/terrain-dialog.service.ts](/src/editor/services/terrain-dialog.service.ts)