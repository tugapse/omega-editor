# PhysicsInspector (`src/editor/inspectors/physics-inspector/physics-inspector.ts`)

This component provides the UI interface for editing physics properties, handling both `ColliderBehaviour` shapes/dimensions and `RigidBodyBehaviour` physical characteristics.

## Look here to
- How do I change the shape of a collider and preserve its current size?
- Where is the logic to automatically size a collider to match an entity's mesh bounds?
- How do I modify the mass, damping, or body type of a rigid body?
- Which methods are responsible for adding a new `ColliderBehaviour` to an entity?
- How can I check if an entity associated with a rigid body has any attached colliders?

## Not here
- The definition of `ColliderBehaviour` or `RigidBodyBehaviour` itself (see `omega-game-engine`).
- The core editor state management or scene access (use [editor/core/editor.service.md](/editor/core/editor.service.md)).
- The general panel structure (see [editor/inspectors/behaviour-panel/behaviour-panel.md](/editor/inspectors/behaviour-panel/behaviour-panel.md)).

## How it works
### Collider Shape Editing Flow
1. User selects a shape type via the UI, triggering `setShape(e)`.
2. `setShape` retrieves the current size using `this.size(c.shape)`.
3. A new `ColliderShape` is generated using `this.shapeOf(type, s.x, s.y, s.z)` to maintain size consistency.
4. The collider's shape is updated: `c.shape = this.shapeOf(...)`.

### Collider Dimension/Property Editing Flow
1. User interacts with input fields (e.g., for half-extents, radius, mass).
2. Specific setters like `setHalfExtent(axis, e)`, `setRound(key, e)`, or `setColliderNumber(key, e)` are called.
3. These setters validate inputs (e.g., ensuring values are non-negative) and directly mutate the properties on `this.collider`.

### Fitting Collider to Mesh Flow
1. `fitToMesh()` is called, which delegates to `private fit(c)`.
2. `private fit(c)` first retrieves the `MeshData` using the static helper `PhysicsInspector.meshOf(c)`.
3. If mesh data exists, `MeshData.getBoundingBox()` calculates the bounds.
4. The collider's offset is set to the center of the bounds.
5. A new shape is created using `this.shapeOf(type, x, y, z)` based on the calculated bounding box dimensions.

### Rigid Body Type/Property Editing Flow
1. User selects a new body type via the UI, triggering `setBodyType(e)`.
2. `setBodyType` updates the `bodyType` property on `this.body`.
3. Numerical properties are set via `setBodyNumber(key, e)`, directly mutating the property on `this.body`.

## Changing it
### Modifying Shape Conversion Logic
1. Update the `size(shape)` method to correctly map an existing `ColliderShape` to standardized {x, y, z} dimensions for a specific shape type.
2. Update the `shapeOf(type, x, y, z)` method to correctly construct a new `ColliderShape` based on the standardized inputs for the target shape type.

### Implementing a New Editable Shape
1. Add the new shape type to the `EditableShape` union type.
2. Add an entry to the `shapes` array in `PhysicsInspector`.
3. Update `size()` and `shapeOf()` to handle the new shape type's dimension mapping and construction logic.

### Adding a New Rigid Body Property
1. Add the property key to the union type used in `setBodyNumber`.
2. Update the UI binding (in `physics-inspector.html`) to expose the new property input.
3. Ensure `setBodyNumber` correctly handles the data type and validation for the new property.

## Contracts & pitfalls
- The `fitToMesh()` function relies on `MeshData.getBoundingBox()` returning a valid bounding box object; if it returns null, the fit operation is skipped.
- `setHalfExtent` enforces a minimum value of 0.001 for box collider half-extents.
- `setRound` enforces minimum values (0.001 for radius, 0 for halfHeight) based on the key being set.
- `addCollider()` emits `onSceneUpdated` via `editorService.onSceneUpdated` after adding a collider, which downstream systems rely on for scene synchronization.
- `PhysicsInspector.meshOf(c)` assumes the parent entity has a `MeshRendererBehaviour` attached to retrieve `MeshData`.

## Configuration
No configuration.
