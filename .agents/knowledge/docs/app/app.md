## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| App | [/app/app.ts](/app/app.ts) |

This component serves as the root application container, responsible for initializing and managing the core game engine scene within the application lifecycle. Its primary duty is to subscribe to scene loading events from the editor service and subsequently set up the necessary rendering components, such as the camera, once a scene is available.

Architecturally, this component acts as a high-level controller or service orchestrator. It integrates the `EditorService` to receive scene data, utilizes `OmegaCoreBridgeService` for initial setup tasks, and manages the lifecycle of the `Scene` object, ensuring proper cleanup via `ngOnDestroy`.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `App` | Class | The root component managing application state and scene lifecycle. |

## 3. Implementation Details & Side Effects
- **Core Logic:** Upon initialization, the component subscribes to `editorService.onSceneLoaded`. When a scene is received, `initializeScene` is called, which sets the scene and then calls `setupCamera`. The `setupCamera` method configures the main camera object by enabling editor updates and setting the aspect ratio based on the canvas viewport dimensions.
- **Side Effects:** Interacts with external services (`EditorService`, `OmegaCoreBridgeService`, `LoadingService`). It interacts with the rendering engine (`omega-game-engine`) by calling `scene.initialize()` and `scene.destroy()`.
- **Error Handling:** None explicitly documented; relies on the underlying service/engine error handling.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/router`, `omega-game-engine`
- **Internal:** [editor/services/editor.service.md](/editor/services/editor.service.md), [app/app.md](/app/app.md)
