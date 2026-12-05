## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| TerrainDialogService | [editor/services/terrain-dialog.service.ts](/editor/services/terrain-dialog.service.ts) |

This component manages the state and interaction flow for dialogs related to creating new terrains. It provides mechanisms to prompt the user for configuration options when initiating a new terrain, and to gather specific parameters when converting a loaded heightmap into a terrain.

It functions as a service layer within the application architecture, acting as a centralized state manager for user input prompts. It coordinates between the UI components that trigger these requests and the logic that consumes the resulting configuration data, such as that found in [editor/scene/terrain-factory.md](/editor/scene/terrain-factory.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `HeightmapRequest` | Interface | Defines the structure for a heightmap request, containing the loaded heightmap and associated options. |
| `TerrainDialogService` | Class | Manages the state and asynchronous prompting for terrain creation and heightmap conversion dialogs. |
| `request` | Signal | A signal holding the current options for the "New terrain" popup, or null if closed. |
| `heightmapRequest` | Signal | A signal holding the current request details for the heightmap popup, or null if closed. |
| `ask()` | Function | Initiates the request for new terrain options, returning a Promise that resolves with the user's input or null. |
| `respond(options: NewTerrainOptions | null): void` | Method | Processes the user's response to the "New terrain" prompt, updating internal state and resolving the pending Promise. |
| `askHeightmap(loaded: LoadedHeightmap): Promise<HeightmapRequest | null>` | Function | Initiates the request for heightmap conversion details, returning a Promise that resolves with the request details or null. |
| `respondHeightmap(answer: HeightmapRequest | null): void` | Method | Processes the user's response to the heightmap prompt, updating internal state and resolving the pending Promise. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service utilizes Angular Signals (`request`, `heightmapRequest`) to maintain the current state of open dialogs. It uses Promise resolution handlers (`resolve`, `resolveHeightmap`) to manage the asynchronous nature of the user interaction flow, allowing calling code to wait for a definitive user response.
- **Side Effects:** None. The service manages internal state via signals and Promises; it does not interact with the network, filesystem, or external processes.
- **Error Handling:** The service relies on the Promise mechanism. If a resolution function is called with `null`, it signals cancellation or no input from the user.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [editor/scene/terrain-factory.md](/editor/scene/terrain-factory.md)
