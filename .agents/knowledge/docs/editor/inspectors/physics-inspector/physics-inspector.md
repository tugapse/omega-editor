# PhysicsInspector (`src/editor/inspectors/physics-inspector/physics-inspector.ts`)

This component provides the UI controls within the editor for configuring the physics properties of a selected entity, specifically managing `ColliderBehaviour` and `RigidBodyBehaviour`.

## Look here to
- How do I change the shape of a collider and maintain its size relative to the mesh?
- Where is the logic to automatically size a collider to fit the entity's mesh?
- How can I modify the mass, damping, or body type of a rigid body?
- Which methods handle toggling physics properties like 'sensor' or 'canSleep'?
- How is the entity removed from the scene via this inspector?

## Not here
- The definition of `ColliderBehaviour` or `RigidBodyBehaviour` itself (see `omega-game-engine`).
- The implementation details of the UI toggling mechanism (see [editor/components/inpector-toggle-panel/inpector-toggle-panel.md](/editor/components/inpector-toggle-panel/inpector-toggle-panel.md)).
- The global scene update mechanism (see [editor/services/editor.service.ts](/editor/services/editor.service.ts)).

## How it works
### Collider Shape Modification Flow
1. The user selects a shape type via the UI, triggering `setShape(e)`.
2. `setShape` retrieves the current shape and calls `this.size(c.shape)` to get current dimensions (x, y, z).
3. It then calls `this.shapeOf(type, s.x, s.y, s.z)` to create the new `ColliderShape` based on the selected type and existing dimensions.
4. The collider's shape is updated: `c.shape = ...`.

### Collider Fitting Flow
1. The user calls `fitToMesh()`.
2. `fitToMesh` calls the private method `fit(c)`.
3. `fit` retrieves the entity's mesh data using `PhysicsInspector.meshOf(c)`.
4. If a mesh exists, it calculates the bounding box (`MeshData.getBoundingBox`) and determines the center and dimensions.
5. It sets the collider's offset to the bounding box center and updates the shape using `this.shapeOf(type, x, y, z)` based on the mesh dimensions.

### Rigid Body Property Update Flow
1. The user interacts with controls to change a property (e.g., mass, body type).
2. The corresponding setter (`setBodyType`, `setBodyNumber`) is called, which directly modifies the property on `this.body`.
3. For adding a collider, `addCollider()` creates a new `ColliderBehaviour`, fits it, and then emits `onSceneUpdated` via `editorService.onSceneUpdated.emit(this.editorService.scene)`.

## Changing it
### Adjusting Shape Conversion Logic
1. Modify `size(shape)` to change how dimensions are extracted from existing `ColliderShape` types.
2. Modify `shapeOf(type, x, y, z)` to change how new `ColliderShape` instances are constructed from input dimensions.
3. Ensure that any changes to the logic in `size` or `shapeOf` are tested against existing collider configurations.

### Implementing Custom Mesh Fitting Behavior
1. If a new type of mesh data is introduced, update `PhysicsInspector.meshOf(c)` to correctly retrieve the new data.
2. Modify the logic inside `private fit(c)` to handle the new data structure when calculating the bounding box.
3. Ensure that the logic in `private fit(c)` correctly maps the new bounding box properties to the existing `ColliderShape` structure.

## Contracts & pitfalls
- The `fit` method assumes that `MeshData.getBoundingBox` returns a valid bounding box object if a mesh is present.
- Shape dimension setters (`setHalfExtent`, `setRound`) enforce minimum values (e.g., 0.001) to prevent division by zero or invalid geometry.
- The `addCollider` method relies on `editorService.onSceneUpdated` being correctly subscribed to by other systems to reflect the change.
- The `remove` method requires user confirmation via `ConfirmationService` before modifying the scene state.

## Configuration
No configuration.
