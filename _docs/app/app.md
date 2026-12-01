## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| App | [src/app/app.ts](/src/app/app.ts) |

This component serves as the root application container, responsible for managing the lifecycle of the main editor scene within the application. Its primary duty is to initialize and maintain the `Scene` instance provided by the `omega-game-engine`, ensuring the camera is correctly configured for the editor viewport upon loading.

Architecturally, `App` acts as a high-level controller that orchestrates interactions between various services. It subscribes to scene loading events from [EditorService](/src/editor/services/editor.service.md) and manages the destruction of the scene upon component destruction, integrating UI state management via [LoadingService](/src/app/services/loading.service.md) and core engine interaction via [OmegaCoreBridgeService](/src/app/services/omega-core-bridge.service.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| App | Class | The root component managing the application state and scene lifecycle. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by running a test calculation via `omegaCoreBridge.runTestCalculation()`. It subscribes to scene load events, triggering `initializeScene` when a scene is available. `initializeScene` sets up the scene and calls `setupCamera`, which configures the main camera's aspect ratio based on the `CanvasViewport`. The `ngOnDestroy` hook ensures the scene is properly destroyed to prevent memory leaks.
- **Side Effects:** Interacts with external state by subscribing to events from [EditorService](/src/editor/services/editor.service.md) and mutates the state of the `Scene` object. It also calls methods on `LoadingService` to hide overlays.
- **Error Handling:** No explicit exception handling is present; the component relies on the underlying services to manage operational errors.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/router`, `omega-game-engine`
- **Internal:** [EditorService](/src/editor/services/editor.service.md), [OmegaCoreBridgeService](/src/app/services/omega-core-bridge.service.md), [LoadingService](/src/app/services/loading.service.md)