## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TerrainDialogService | [src/editor/services/terrain-dialog.service.ts](/src/editor/services/terrain-dialog.service.ts) |

This component manages the user interaction flows related to terrain creation within the editor. It provides mechanisms to asynchronously request user input for two distinct scenarios: defining the parameters for a new, flat terrain, and determining how an existing heightmap should be converted into a terrain object.

It functions as a dedicated service layer responsible for mediating between the editor's core logic and the UI dialogs. It holds the state of pending requests (`request` and `heightmapRequest`) and manages the promise resolution lifecycle for these interactions, allowing other parts of the application to await user decisions.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `HeightmapRequest` | Interface | Defines the structure for a heightmap request, containing the loaded heightmap and associated terrain options. |
| `TerrainDialogService` | Class | Manages the state and asynchronous requests for terrain creation and heightmap processing dialogs. |
| `request` | Signal | A signal holding the current options for the "New terrain" popup, or `null` if closed. |
| `heightmapRequest` | Signal | A signal holding the current request details for the heightmap popup, or `null` if closed. |
| `ask()` | Method | Initiates the request for new terrain options, returning a Promise that resolves with the user's selection or `null` if cancelled. |
| `respond(options: NewTerrainOptions | null)` | Method | Processes the user's response to the "New terrain" prompt, updating internal state and resolving the pending Promise. |
| `askHeightmap(loaded: LoadedHeightmap)` | Method | Initiates the request for heightmap conversion details, returning a Promise that resolves with the user's selection or `null` if cancelled. |
| `respondHeightmap(answer: HeightmapRequest | null)` | Method | Processes the user's response to the heightmap prompt, updating internal state and resolving the pending Promise. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service uses internal `Promise` resolvers (`resolve` and `resolveHeightmap`) paired with Angular `signal`s to manage asynchronous request lifecycles. When `ask()` or `askHeightmap()` is called, a Promise is created, and the corresponding resolver is stored. Subsequent calls to `respond()` or `respondHeightmap()` use the stored resolver to fulfill the waiting Promise and clear the request state.
- **Side Effects:** None. The service manages internal state (signals and private resolvers) and does not interact with the network, filesystem, or external global state outside of its internal Angular dependency injection context.
- **Error Handling:** No explicit exception handling is present; the service relies on the Promise rejection mechanism if an underlying asynchronous operation were to fail (though none are shown).

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [HeightmapTerrainOptions](/editor/scene/terrain-factory.md), [LoadedHeightmap](/editor/scene/terrain-factory.md), [NEW_TERRAIN_DEFAULT](/editor/scene/terrain-factory.md), [NewTerrainOptions](/editor/scene/terrain-factory.md)