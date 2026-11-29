## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| PhysicsInspector | [editor/inspectors/physics-inspector/physics-inspector.ts](/editor/inspectors/physics-inspector/physics-inspector.ts) |

This component serves as the dedicated UI inspector for physics-related behaviours within the editor, specifically handling `ColliderBehaviour` and `RigidBodyBehaviour`. Its primary responsibility is to expose controls that allow users to modify physical properties such as collider shapes (box, sphere, etc.), body types (Dynamic, Fixed), mass, damping, and collision settings directly within the editor interface.

Architecturally, `PhysicsInspector` functions as a specialized UI component that consumes physics data from the entity it is attached to. It relies on services like [EditorService](/editor/services/editor.service.md) to manage scene updates and [ConfirmationService](/src/app/services/confirmation.service.md) for user confirmation before destructive actions like removal.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| PhysicsInspector | Class | The main component managing physics inspector logic. |
| EditableShape | Type | Defines the possible shapes that a collider can adopt ('box', 'sphere', 'capsule', 'cylinder'). |
| ColliderBehaviour | Type | Represents the physics collider attached to an entity. |
| RigidBodyBehaviour | Type | Represents the physics body properties attached to an entity. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages two distinct sets of properties: one for colliders (shape dimensions, offsets, friction) and one for rigid bodies (mass, body type). It contains complex methods like `fitToMesh()` which calculates the bounding box of an entity's mesh to automatically size and position a collider shape around it. It also provides helper methods (`size`, `shapeOf`) to translate between abstract shape definitions and concrete physics data structures.
- **Side Effects:** The component mutates the state of the `ColliderBehaviour` and `RigidBodyBehaviour` instances passed via `@Input()`. It interacts with the external state by calling `this.editorService.onSceneUpdated.emit(this.editorService.scene)` upon adding or removing behaviours. It also uses `ConfirmationService` to trigger user-initiated state changes.
- **Error Handling:** The component employs checks (e.g., `if (!c) return;`) throughout its setter methods to prevent runtime errors when the input `behaviour` is null or when specific shape types are not supported for a given operation.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `omega-game-engine`
- **Internal:** [InpectorTogglePanel](/editor/components/inpector-toggle-panel/inpector-toggle-panel.md), [EditorService](/editor/services/editor.service.md), [ConfirmationService](/src/app/services/confirmation.service.md), [Icon](/src/app/components/icon/icon.md)