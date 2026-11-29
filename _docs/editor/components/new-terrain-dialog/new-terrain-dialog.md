## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **NewTerrainDialog** | [src/editor/components/new-terrain-dialog/new-terrain-dialog.ts](/src/editor/components/new-terrain-dialog/new-terrain-dialog.ts) |

This component is responsible for presenting a user interface dialog that allows users to configure the parameters for generating a new flat terrain. It manages the state of these configuration options—such as chunk size, resolution, and dimensions—and provides methods to finalize or cancel the creation process.

Architecturally, this component acts as a presentation layer controller for terrain generation setup. It interacts heavily with the [TerrainDialogService](/editor/services/terrain-dialog.service.md) to request initial options and respond with the final configuration. It utilizes constants and types defined in [terrain-factory](/editor/scene/terrain-factory.md) to maintain data integrity during configuration.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `open` | Computed Signal | Boolean indicating if the dialog is currently active (i.e., if the service request is not null). |
| `options` | Signal | Holds the current configuration state of the terrain options, initialized with defaults. |
| `chunkSizes` | Readonly | Array of available chunk sizes for selection. |
| `resolutions` | Readonly | Array of available resolutions for selection. |
| `maxSide` | Readonly | The maximum allowed side dimension for the terrain. |
| `maxChunks` | Readonly | The maximum allowed number of chunks for the terrain. |
| `set(key: keyof NewTerrainOptions, e: Event)` | Method | Updates a specific terrain option based on an input event, ensuring the value is clamped. |
| `pick(x: number, z: number)` | Method | Sets the chunksX and chunksZ properties based on grid coordinates provided by the user. |
| `range(n: number)` | Method | Generates an array of sequential numbers from 1 to `n`. |
| `formatMetres(m: number)` | Method | Converts a numerical distance in meters into a human-readable string format (e.g., "1.23 km" or "500 m"). |
| `create()` | Method | Finalizes the current options and sends them to the dialog service for terrain creation. |
| `cancel()` | Method | Closes the dialog by sending a null response to the dialog service. |
| `onKey(e: KeyboardEvent)` | HostListener | Handles global keyboard events, allowing users to cancel via 'Escape' or confirm via 'Enter'. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes its state using `NEW_TERRAIN_DEFAULT` and uses an `effect` hook to automatically populate `this.options` when the `TerrainDialogService` requests a configuration. Computed signals derive derived properties like `width`, `depth`, `count`, `spacing`, and `heavy` based on the current `options` state. User input modifies the `options` signal, which automatically triggers updates to all derived computed properties.
- **Side Effects:** The component interacts with the external state managed by `TerrainDialogService` via `dialog.request()` and `dialog.respond()`. It also listens to global keyboard events via `@HostListener`.
- **Error Handling:** The `clampNewTerrain` function, imported from [terrain-factory](/editor/scene/terrain-factory.md), is used in setters and lifecycle hooks to ensure that user-provided or requested values adhere to defined constraints before being set or responded with.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [terrain-factory](/editor/scene/terrain-factory.md), [terrain-dialog.service](/editor/services/terrain-dialog.service.md)