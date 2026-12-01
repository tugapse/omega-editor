## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **PhysicsInspector** | [src/editor/inspectors/physics-inspector/physics-inspector.ts](/src/editor/inspectors/physics-inspector/physics-inspector.ts) |

This component serves as the dedicated UI inspector for editing physics properties of selected entities, specifically handling both `ColliderBehaviour` and `RigidBodyBehaviour`. It provides a structured interface for users to modify geometric properties (shape, size, offset) of colliders and physical parameters (mass, damping, body type) of rigid bodies directly within the editor viewport.

Architecturally, `PhysicsInspector` acts as a presentation layer component, consuming physics data via the `@Input()` property. It coordinates interactions with the wider editor state by utilizing injected services like [EditorService](/src/editor/services/editor.service.md) and [ConfirmationService](/src/app/services/confirmation.service.md) to apply changes and notify the scene of updates.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `PhysicsInspector` | Class | Manages the display and modification of physics properties for a given `ColliderBehaviour` or `RigidBodyBehaviour`. |
| `shapes` | Readonly Property | An array defining the editable shape types available for colliders. |
| `bodyTypes` | Readonly Property | An array defining the possible rigid body types (`RigidBodyType`). |
| `collider` | Getter | Returns the `ColliderBehaviour` instance if the input behaviour is a collider. |
| `body` | Getter | Returns the `RigidBodyBehaviour` instance if the input behaviour is a rigid body. |
| `title` | Getter | Returns a descriptive string indicating whether the inspector is currently viewing a 'Collider' or 'Rigid body'. |
| `shapeType` | Getter | Returns the string identifier of the current collider's shape type. |
| `editable` | Getter | Boolean indicating if the current collider shape type is one of the defined editable types. |
| `dims` | Getter | Returns an object containing the dimensions (halfExtents, radius, halfHeight) of the current shape. |
| `setShape(e: Event)` | Method | Changes the collider's shape based on the selected type from an event target. |
| `setHalfExtent(axis: 0 | 1 | 2, e: Event)` | Method | Sets the half-extent along a specified axis for a box collider. |
| `setRound(key: 'radius' | 'halfHeight', e: Event)` | Method | Sets the radius or half-height for spherical, capsule, or cylinder shapes. |
| `setOffset(axis: 0 | 1 | 2, e: Event)` | Method | Sets the offset of the collider along a specified axis. |
| `setColliderNumber(key: 'friction' | 'restitution' | 'density' | 'mass', e: Event)` | Method | Sets numerical properties (friction, restitution, density, mass) of the collider. |
| `toggleCollider(key: 'sensor' | 'contactEvents')` | Method | Toggles boolean properties like 'sensor' or 'contactEvents' on the collider. |
| `mesh` | Getter | Returns the `MeshData` associated with the collider's entity, if available. |
| `fitToMesh()` | Method | Calculates and applies a collider shape that fits the bounding box of the entity's mesh. |
| `setBodyType(e: Event)` | Method | Changes the `bodyType` of the rigid body based on the selected value. |
| `bodyHint` | Getter | Returns a descriptive hint string for the current rigid body type. |
| `setBodyNumber(key: 'mass' | 'linearDamping' | 'angularDamping' | 'gravityScale', e: Event)` | Method | Sets numerical properties of the rigid body. |
| `toggleBody(key: 'ccd' | 'canSleep')` | Method | Toggles boolean physics properties of the rigid body. |
| `hasCollider` | Getter | Checks if the entity or any ancestor possesses a `ColliderBehaviour`. |
| `addCollider()` | Method | Adds a new `ColliderBehaviour` to the entity's parent and attempts to fit it to the mesh. |
| `toggleActive()` | Method | Toggles the active state of the entire physics behaviour. |
| `remove()` | Method | Prompts the user to confirm removal of the physics behaviour and executes removal if confirmed. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component manages two distinct sets of logic: collider editing (shape manipulation, dimension setting, fitting to mesh) and rigid body editing (type selection, mass/damping adjustment). The `fit` method is central to collider editing, using `MeshData.getBoundingBox` to derive dimensions that encompass the entity's geometry. State changes are managed by directly mutating the properties of the input `behaviour` object.
- **Side Effects:** The component mutates the state of the input `behaviour` object. It also triggers external state updates by calling `this.editorService.onSceneUpdated.emit(this.editorService.scene)` upon adding or removing behaviours. The `remove()` method interacts with the [ConfirmationService](/src/app/services/confirmation.service.md) to handle user confirmation before mutation.
- **Error Handling:** The `remove()` method relies on the subscription returned by `ConfirmationService.confirm()` to handle the user's decision, preventing mutation if the user cancels. Fallbacks are present in dimension calculations (e.g., using `Math.max(..., 0.001)` to prevent zero/negative values).

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `omega-game-engine`
- **Internal:** [InpectorTogglePanel](/src/editor/components/inpector-toggle-panel/inpector-toggle-panel.md), [EditorService](/src/editor/services/editor.service.md), [ConfirmationService](/src/app/services/confirmation.service.md), [Icon](/src/app/components/icon/icon.md)