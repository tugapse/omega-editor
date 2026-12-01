## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **PhysicsInspector** | [src/editor/inspectors/physics-inspector/physics-inspector.ts](/src/editor/inspectors/physics-inspector/physics-inspector.ts) |

This component serves as the UI inspector panel responsible for allowing users to modify the physical properties of selected entities within the editor environment. It manages two distinct types of physics behaviours: `ColliderBehaviour` (defining shape, size, and surface properties) and `RigidBodyBehaviour` (defining mass, damping, and body type). Its primary responsibility is to expose controls that map directly to the properties of the bound physics behaviour.

Architecturally, `PhysicsInspector` acts as a presentation layer component, consuming a `ColliderBehaviour` or `RigidBodyBehaviour` via an `@Input()`. It utilizes services like [EditorService](/src/editor/services/editor.service.md) and [ConfirmationService](/src/app/services/confirmation.service.md) to interact with the scene state and manage user confirmations before applying changes to the underlying physics objects.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `PhysicsInspector` | Class | Component responsible for displaying and editing physics properties. |
| `EditableShape` | Type | Union type defining the possible shapes editable by the inspector: 'box', 'sphere', 'capsule', or 'cylinder'. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages state based on the input `behaviour`. It provides getters (`collider`, `body`, `title`) to determine which type of physics is being inspected. For colliders, it offers methods to set shape, dimensions, offset, and physical properties. It includes complex logic (`fit`, `meshOf`) to automatically size a collider to the bounding box of an associated mesh. For rigid bodies, it allows setting the body type and physical parameters like mass.
- **Side Effects:** The component mutates the state of the bound `ColliderBehaviour` or `RigidBodyBehaviour` instances when setters are called. It interacts with the scene state by emitting events via `EditorService` upon adding or removing behaviours. It also uses `ConfirmationService` to prompt the user before removing a behaviour.
- **Error Handling:** Fallback mechanisms are used in setters (e.g., `Math.max(..., 0)`) to ensure physical properties remain non-negative. The `remove()` method relies on the subscription mechanism of `ConfirmationService` to handle user cancellation.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [InpectorTogglePanel](/src/editor/components/inpector-toggle-panel/inpector-toggle-panel.md), [EditorService](/src/editor/services/editor.service.md), [ConfirmationService](/src/app/services/confirmation.service.md), `omega-game-engine` (for `ColliderBehaviour`, `ColliderShape`, `MeshData`, `MeshRendererBehaviour`, `RigidBodyBehaviour`, `RigidBodyType`), `src/app/components/icon/icon/icon.md`