## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TerrainDialogService | [src/editor/services/terrain-dialog.service.ts](/src/editor/services/terrain-dialog.service.ts) |

This component manages the state and interaction flow for dialogs related to terrain creation within the editor. It specifically handles two distinct user interactions: requesting options for creating a new terrain from scratch, and requesting configuration details for converting an existing heightmap into a terrain.

It acts as a centralized service layer responsible for mediating asynchronous user input from UI components. By exposing signals for the current requests, it allows other parts of the application, such as the UI, to observe the state of these dialogs without directly managing the underlying promise resolution logic.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `HeightmapRequest` | Interface | Defines the data structure required when requesting heightmap conversion, containing the loaded heightmap and associated options. |
| `TerrainDialogService` | Class | Manages the state and asynchronous request/response cycle for terrain creation and heightmap processing. |
| `request` | Signal | A signal holding the current `NewTerrainOptions` or `null` if the "New terrain" dialog is closed. |
| `heightmapRequest` | Signal | A signal holding the current `HeightmapRequest` or `null` if the heightmap dialog is closed. |
| `ask()` | Method | Initiates the request for new terrain options, returning a Promise that resolves when the user responds. |
| `respond(options: NewTerrainOptions \| null): void` | Method | Processes the user's response to the "New terrain" dialog, updating internal state and resolving the pending promise. |
| `askHeightmap(loaded: LoadedHeightmap): Promise<HeightmapRequest \| null>` | Method | Initiates the request for heightmap conversion details, returning a Promise that resolves upon user input. |
| `respondHeightmap(answer: HeightmapRequest \| null): void` | Method | Processes the user's response to the heightmap dialog, updating state and resolving the pending promise. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service uses internal private resolvers (`resolve`, `resolveHeightmap`) paired with `Promise` constructors to manage asynchronous waiting states. The `ask` methods set the relevant signal to indicate an active dialog, and the corresponding `respond` methods clear the signal and invoke the stored resolver with the user's input. State persistence for the last answer is maintained via the `last` private field.
- **Side Effects:** The service mutates its internal state via `signal.set()` calls, which affects observable consumers. It manages asynchronous flow control via Promises.
- **Error Handling:** The service relies on the caller to provide valid responses or `null` upon cancellation. There is no explicit try/catch block for external errors; promise rejection handling is delegated to the caller of `ask()` or `askHeightmap()`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [HeightmapTerrainOptions](/src/editor/scene/terrain-factory.ts), [LoadedHeightmap](/src/editor/scene/terrain-factory.ts), [NEW_TERRAIN_DEFAULT](/src/editor/scene/terrain-factory.ts), [NewTerrainOptions](/src/editor/scene/terrain-factory.ts), [defaultHeightmapOptions](/src/editor/scene/terrain-factory.ts)