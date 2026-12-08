## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| PhysicsInspector | /editor/inspectors/physics-inspector/physics-inspector.ts |

This component serves as the dedicated inspector panel for managing physics-related properties of a selected entity within the editor environment. Its primary responsibility is to expose and allow runtime modification of both `ColliderBehaviour` properties (such as shape, size, and friction) and `RigidBodyBehaviour` properties (such as mass, body type, and damping).

It acts as a specialized configuration interface within the broader application architecture. It consumes the `ColliderBehaviour` or `RigidBodyBehaviour` via an `@Input()` and utilizes services like [EditorService](/editor/services/editor.service.md) and [ConfirmationService](/app/services/confirmation.service.md) to interact with the scene state and manage entity modifications.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `PhysicsInspector` | Class | Manages the display and modification of physics behaviours attached to an entity. |
| `collider` | Getter | Returns the `ColliderBehaviour` instance if the input behaviour is a collider. |
| `body` | Getter | Returns the `RigidBodyBehaviour` instance if the input behaviour is a rigid body. |
| `title` | Getter | Returns a string indicating whether the inspector is currently showing 'Collider' or 'Rigid body'. |
| `shapeType` | Getter | Returns the string identifier of the current collider shape type. |
| `editable` | Getter | Returns true if the current collider shape type is one of the predefined editable shapes. |
| `dims` | Getter | Returns an object containing the dimensional properties (halfExtents, radius, halfHeight) of the collider shape. |
| `setShape(e: Event)` | Method | Changes the collider's shape based on the selected type, attempting to preserve size. |
| `setHalfExtent(axis: 0 \| 1 \| 2, e: Event)` | Method | Sets the half-extent along a specified axis for a box collider. |
| `setRound(key: 'radius' \| 'halfHeight', e: Event)` | Method | Sets the radius or half-height for spherical or cylindrical shapes. |
| `setOffset(axis: 0 \| 1 \| 2, e: Event)` | Method | Sets the offset vector along a specified axis for the collider. |
| `setColliderNumber(key: 'friction' \| 'restitution' \| 'density' \| 'mass', e: Event)` | Method | Sets numerical properties like friction or mass on the collider. |
| `toggleCollider(key: 'sensor' \| 'contactEvents')` | Method | Toggles boolean properties like 'sensor' or 'contactEvents' on the collider. |
| `mesh` | Getter | Returns the `MeshData` associated with the collider, if available. |
| `fitToMesh()` | Method | Recalculates and resizes the collider shape to fit the bounding box of the entity's mesh. |
| `setBodyType(e: Event)` | Method | Changes the `bodyType` property of the rigid body. |
| `bodyHint` | Getter | Returns a descriptive hint string for the current rigid body type. |
| `setBodyNumber(key: 'mass' \| 'linearDamping' \| 'angularDamping' \| 'gravityScale', e: Event)` | Method | Sets numerical properties on the rigid body. |
| `toggleBody(key: 'ccd' \| 'canSleep')` | Method | Toggles boolean properties on the rigid body. |
| `hasCollider` | Getter | Determines if any collider exists on the entity or its descendants. |
| `addCollider()` | Method | Adds a new `ColliderBehaviour` to the entity's parent and fits it to the mesh. |
| `toggleActive()` | Method | Toggles the active state of the entire behaviour. |
| `remove()` | Method | Prompts the user to confirm removal of the behaviour and removes it from the entity. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages two distinct sets of properties based on the input behaviour: collider properties (shape definition, size manipulation via `setShape`, `setHalfExtent`, etc.) and rigid body properties (type setting, mass/damping adjustment). It includes complex geometric logic in `fit()` to calculate the bounding box of an entity's mesh and adjust the collider shape to match it. It also includes recursive traversal logic in `hasCollider` to check for colliders in the entity hierarchy.
- **Side Effects:** Interacts with the network/scene state via `editorService.onSceneUpdated.emit()`. It reads and writes to the entity's behaviour properties (`c.shape`, `c.offset`, `b.bodyType`, etc.). It uses `ConfirmationService` to prompt user interaction before calling `remove()`.
- **Error Handling:** Input validation is performed extensively within setters (e.g., checking if `c` or `b` exists before modifying them). Numerical inputs are clamped using `Math.max(..., 0)` or `Math.max(..., 0.001)` to prevent invalid physical states.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `omega-game-engine`
- **Internal:** [editor/components/inpector-toggle-panel/inpector-toggle-panel.ts](/editor/components/inpector-toggle-panel/inpector-toggle-panel.md), [editor/services/editor.service.ts](/editor/services/editor.service.md), [app/components/icon/icon.ts](/app/components/icon/icon.md), [app/services/confirmation.service.ts](/app/services/confirmation.service.md)
