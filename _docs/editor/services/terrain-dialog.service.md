## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **TerrainDialogService** | [src/editor/services/terrain-dialog.service.ts](/src/editor/services/terrain-dialog.service.ts) |

This component manages the asynchronous dialogue flow for terrain creation within the editor. It handles two distinct user interactions: requesting parameters for a new terrain setup via `NewTerrainOptions`, and soliciting configuration details for converting a loaded heightmap into terrain via `HeightmapRequest`.

It acts as a centralized service layer responsible for coordinating user input prompts. It interfaces with the core terrain factory logic, specifically relying on definitions from [HeightmapTerrainOptions](/editor/scene/terrain-factory.md) and [LoadedHeightmap](/editor/scene/terrain-factory.md) to drive the dialog state machine.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `HeightmapRequest` | Interface | Defines the structure for a heightmap popup, containing the loaded heightmap and associated options. |
| `TerrainDialogService` | Class | Manages the state and asynchronous requests for terrain creation dialogues. |
| `request` | signal | A signal holding the current options for the "New terrain" popup, or null if closed. |
| `heightmapRequest` | signal | A signal holding the current request details for the heightmap popup, or null if closed. |
| `ask()` | Method | Initiates the request for new terrain options, returning a Promise that resolves with the user's input or null. |
| `respond(options: NewTerrainOptions | null): void` | Method | Processes the user's response to the "New terrain" prompt, updating internal state and resolving the pending Promise. |
| `askHeightmap(loaded: LoadedHeightmap): Promise<HeightmapRequest | null>` | Method | Initiates the request for heightmap conversion details, returning a Promise that resolves with the user's input or null. |
| `respondHeightmap(answer: HeightmapRequest | null): void` | Method | Processes the user's response to the heightmap prompt, updating internal state and resolving the pending Promise. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service uses internal `signal` properties to manage the visible state of the two dialogs (`request` and `heightmapRequest`). The `ask` methods set up Promises and store resolve functions (`this.resolve`, `this.resolveHeightmap`) to pause execution until the corresponding `respond` method is called. The `respond` methods then execute the stored resolve functions with the provided answer.
- **Side Effects:** The service mutates its internal state via `signal.set()` calls. It does not interact with the network or filesystem directly.
- **Error Handling:** The service relies on the Promise mechanism; if a resolution fails or is not called, the associated Promise remains pending. There is no explicit try/catch block for external errors.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [HeightmapTerrainOptions](/editor/scene/terrain-factory.md), [LoadedHeightmap](/editor/scene/terrain-factory.md), [NewTerrainOptions](/editor/scene/terrain-factory.md)