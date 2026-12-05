## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| SceneTreeService | [editor/services/scene-tree.service.ts](/editor/services/scene-tree.service.ts) |

This component serves as the central management service for the scene hierarchy within the application. Its primary responsibility is to manage events related to the selection of entities within the game scene, providing a centralized mechanism for other parts of the application to react when a specific entity is highlighted or chosen.

It functions as a core service layer, acting as a communication hub between the scene rendering/interaction logic and various UI components. It exposes an event emitter, allowing decoupled modules like the inspector panel or scene graph viewer to subscribe to entity selection changes managed by the system.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| onEntitySelected | EventEmitter | An event emitter that broadcasts the `SceneEntity` whenever an entity is selected in the scene. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service initializes an `EventEmitter` to manage the notification pipeline for entity selection events.
- **Side Effects:** None.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** `omega-game-engine`
