## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| NewTerrainDialog | /editor/components/new-terrain-dialog/new-terrain-dialog.ts |

This component is responsible for presenting a user interface dialog that allows the user to configure the parameters for generating a new terrain chunk. It manages the state related to the terrain's dimensions, chunk count, and resolution, providing controls for the user to define these properties before creation.

It functions as a presentation layer component within the application architecture. It interacts with the [TerrainDialogService](/editor/services/terrain-dialog.service.md) to request and respond to user input, and it relies on constants and utility functions defined in [TerrainFactory](/editor/scene/terrain-factory.md) to validate and structure the configuration options.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `NewTerrainDialog` | Class | Manages the state and interaction for the new terrain creation dialog. |
| `open` | Computed Signal | Boolean indicating whether the dialog is currently open based on the service request. |
| `options` | Signal | Holds the current configuration options for the new terrain, initialized with defaults. |
| `chunkSizes` | Readonly Property | Array containing predefined chunk size options. |
| `resolutions` | Readonly Property | Array containing predefined resolution options. |
| `maxSide` | Readonly Property | Maximum allowed side dimension for the terrain. |
| `maxChunks` | Readonly Property | Maximum allowed number of terrain chunks. |
| `width` | Computed Signal | Calculates the total width of the terrain based on chunk size and chunksX. |
| `depth` | Computed Signal | Calculates the total depth of the terrain based on chunk size and chunksZ. |
| `count` | Computed Signal | Calculates the total number of chunks (chunksX * chunksZ). |
| `spacing` | Computed Signal | Calculates the spacing between chunks based on chunk size and resolution. |
| `heavy` | Computed Signal | Determines if the terrain configuration is considered "heavy" based on chunk count and resolution. |
| `set(key: keyof NewTerrainOptions, e: Event)` | Method | Updates a specific terrain option based on an input event, applying clamping. |
| `pick(x: number, z: number)` | Method | Sets the chunksX and chunksZ options based on grid coordinates. |
| `range(n: number)` | Method | Generates an array of sequential numbers from 1 up to `n`. |
| `formatMetres(m: number)` | Method | Converts a numeric value (meters) into a human-readable string (e.g., "1.5 km"). |
| `create()` | Method | Submits the current terrain options to the dialog service for creation. |
| `cancel()` | Method | Closes the dialog by responding with null to the dialog service. |
| `onKey(e: KeyboardEvent)` | Method | Handles global keyboard events, allowing 'Escape' to cancel or 'Enter' to create. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes its state using default values and uses an `effect` hook to automatically update the `options` signal whenever the `TerrainDialogService` requests a new configuration. Computed signals derive derived properties like total width, depth, and chunk count from the primary `options` signal. User input modifies the `options` signal, which triggers recalculations across all derived signals.
- **Side Effects:** Interacts with the network/external state via the injected `TerrainDialogService` to request and respond to the dialog state. It also listens to global keyboard events via `@HostListener`.
- **Error Handling:** The `set` method uses `clampNewTerrain` from [TerrainFactory](/editor/scene/terrain-factory.md) to ensure that any input value is validated and constrained before updating the state.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [TerrainFactory](/editor/scene/terrain-factory.md), [TerrainDialogService](/editor/services/terrain-dialog.service.md)
