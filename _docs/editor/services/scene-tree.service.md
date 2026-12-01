## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| SceneTreeService | [src/editor/services/scene-tree.service.ts](/src/editor/services/scene-tree.service.ts) |

This component is responsible for managing the observable state related to the scene hierarchy within the game engine context. Its primary responsibility is to provide a mechanism for external parts of the application to subscribe to events concerning the selection of entities within the scene.

As a service, it acts as a centralized communication hub for scene interaction events. It integrates with the core engine types, specifically `SceneEntity` and `Scene`, allowing other parts of the application, such as UI controllers or scene management logic, to react when a specific entity is chosen.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| onEntitySelected | EventEmitter<SceneEntity> | An event emitter that broadcasts the `SceneEntity` whenever an entity is selected within the scene. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service initializes an `EventEmitter` named `onEntitySelected` to facilitate event broadcasting.
- **Side Effects:** None. It manages internal event state but does not interact with external systems like network or filesystem.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [omega-game-engine](/omega-game-engine.md)