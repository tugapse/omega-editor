# PhysicsInspector (`src/editor/inspectors/physics-inspector/physics-inspector.ts`)

This component manages the UI and logic for inspecting and editing physics properties, distinguishing between `ColliderBehaviour` and `RigidBodyBehaviour`.

## Look here to
- How to change the shape of a collider while preserving its current size.
- Where to find the logic to fit a collider's shape precisely around an entity's mesh bounding box.
- How to modify the mass, damping, or body type for a `RigidBodyBehaviour`.
- How to add a new `ColliderBehaviour` to an entity and automatically size it.
- Where to find the logic that determines if an entity has any attached colliders.

## Not here
- The definition of physics types like `ColliderBehaviour` or `RigidBodyBehaviour` (defined in `omega-game-engine`).
- The implementation of the editor state or scene updates (handled by `EditorService` ([editor/core/editor.service.md])).
- The UI components for toggling between inspectors (handled by `InpectorTogglePanel` ([editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md])).

## How it works
### Collider Shape Editing Flow
1. User selects a shape type via the shape selector.
2. `setShape(e)` is called, which retrieves the current shape dimensions using `size(c.shape)`.
3. A new `ColliderShape` is created using `shapeOf(type, s.x, s.y, s.z)`, which recalculates dimensions based on the new type.
4. The collider's shape is updated: `c.shape = this.shapeOf(type, s.x, s.y, s.z);`.

### Collider Fitting Flow
1. User calls `fitToMesh()`, which invokes `fit(c)`.
2. `fit(c)` retrieves the `MeshData` via `PhysicsInspector.meshOf(c)`.
3. If mesh data exists, `MeshData.getBoundingBox` is called to get the bounding box `b`.
4. The collider's offset is set to the center of the bounding box: `c.offset = [(b.max_x + b.min_x) / 2, (b.max_y + b.min_y) / 2, (b.max_z + b.min_z) / 2];`.
5. A new shape is created using `shapeOf` based on the mesh dimensions.

### Rigid Body Type Setting Flow
1. User selects a new body type via the body type selector.
2. `setBodyType(e)` is called, which updates the `bodyType` property of the `RigidBodyBehaviour` instance: `b.bodyType = (e.target as HTMLSelectElement).value as RigidBodyType;`.

### Adding a Collider Flow
1. User calls `addCollider()`.
2. A new `ColliderBehaviour` instance `c` is created.
3. `e.addBehaviour(c)` adds it to the parent entity.
4. `this.fit(c)` is immediately called to size the new collider to the entity's mesh.
5. `editorService.onSceneUpdated.emit` notifies the system of the scene change.

## Changing it
### Modifying Shape Conversion Logic
1. Update the `size(shape: ColliderShape)` method if the interpretation of a specific `ColliderShape` type needs adjustment.
2. Update the `shapeOf(type: EditableShape, x: number, y: number, z: number)` method if the resulting dimensions for a new shape type need modification.

### Implementing Custom Fit Behavior
1. Modify the `fit(c: ColliderBehaviour)` method to use a different method than `MeshData.getBoundingBox` to calculate the required size/offset.
2. Ensure that the resulting `ColliderShape` is correctly constructed using `shapeOf` after the new calculation.

### Adding a New Editable Shape Type
1. Add the new shape ID and label to the `shapes` array.
2. Implement the necessary logic within `size()` to correctly convert the new shape's internal parameters into standardized `{x, y, z}` size components.
3. Implement the logic within `shapeOf()` to correctly construct the new `ColliderShape` from the standardized `{x, y, z}` inputs.

## Contracts & pitfalls
- The `setHalfExtent` method assumes the collider shape type is 'box'; attempting to use it on other types will result in no change.
- The `setRound` method has specific logic: for 'sphere', it only updates the `radius`; for 'capsule'/'cylinder', it updates the corresponding dimension.
- `fitToMesh()` relies on `PhysicsInspector.meshOf(c)` successfully retrieving `MeshData` from the parent entity's renderer behaviour.
- `addCollider()` emits `onSceneUpdated` after adding and fitting the collider, which is the expected trigger for scene synchronization.
- The `remove()` method requires user confirmation via `ConfirmationService` before removing the behaviour from the parent entity.

## Configuration
No configuration.
