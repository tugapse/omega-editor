## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| SceneTreeService | [src/editor/services/scene-tree.service.ts](/src/editor/services/scene-tree.service.ts) |

This component is responsible for managing the state and events related to the scene hierarchy within the game engine. Its primary responsibility is to provide a centralized mechanism for notifying interested parties when a specific entity within the scene is selected by the user or system.

It functions as a core service within the application's architecture, acting as an event broadcaster. It integrates with the engine's core data structures, specifically `SceneEntity` and `Scene`, to facilitate decoupled communication between various parts of the editor or game runtime.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| onEntitySelected | EventEmitter | An event emitter that broadcasts a `SceneEntity` whenever an entity selection event occurs. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service initializes an `EventEmitter` instance, `onEntitySelected`, which serves as the public interface for subscribing to entity selection events.
- **Side Effects:** None. The service manages internal event emission based on external calls (not shown) and does not interact with the network or filesystem.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [omega-game-engine](/omega-game-engine.md)