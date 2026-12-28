# EntityCreatorService (`src/editor/scene/entities/entity-creator.service.ts`)

This service is responsible for defining and providing all possible entity types that can be instantiated and added to a scene within the editor, managing the registration of built-in and project-defined entities.

## Look here to
- How to register a new built-in entity type for the scene menu?
- What is the flow for adding a terrain entity, including heightmap loading?
- Where is the logic to determine the correct ordering of entity types based on 2D vs 3D mode?
- How to add a custom UI entity type that uses the `add` method instead of `create`?
- How does the service handle naming conflicts when creating new entities?

## Not here
- The specific implementation details of creating a Sprite or Primitive entity are in ([editor/scene/entities/sprite-entities.ts](/editor/scene/entities/sprite-entities.md)) and ([editor/scene/entities/primitive-factory.ts](/editor/scene/entities/primitive-factory.md)).
- The logic for placing an entity relative to the camera or other objects is in ([editor/scene/entities/front-placement.ts](/editor/scene/entities/front-placement.md)).
- The definition of entity groups and metadata is handled by the `EntityKind` interface and `EntityGroup` type.

## How it works
### Adding a standard entity
1. The `add` method is called with an `EntityKind` and an optional `parent`.
2. If `kind.add` exists, it is called directly with the `parent`.
3. Otherwise, `kind.create()` is called to generate the `entity`.
4. If entity creation succeeds and the scene hasn't changed, the entity is placed:
    a. If no `parent` is provided and the `kind.group` is not 'terrain', `FrontPlacement.place` is called.
    b. If no `parent` is provided and the group is '2d' or 'particles' (and 2D mode is active), `EntityCreatorService.ontoPlane` is called.
5. The entity's tree is added to the scene, and if a `parent` was provided, the entity is parented to it.
6. `ops.added` is called to record the creation in history.

### Creating terrain entities
1. For standard terrain, `flatTerrain` calls `terrainDialog.ask()` to get options, and then `TerrainFactory.createEntity` is used, followed by `besideOthers` to place it.
2. For heightmap terrain, `heightmapTerrain` calls `files.pick()` to select a file, then `files.load(file)` to read it.
3. `terrainDialog.askHeightmap` is called with the loaded data.
4. If successful, `TerrainFactory.createEntity` is used, and the resulting terrain behaviour is registered in `heightmapSources`.
5. The entity is placed using `besideOthers`.

### Determining entity order
1. `kinds()` gathers all built-in and registered entities.
2. `ordered` sorts these kinds based on `is2D` mode:
    a. In 2D mode, 'empty' and '2d' kinds come first.
    b. In 3D mode, kinds not in the 'late' set ('primitive', 'terrain', 'water', 'probe') come first.
    c. Finally, the 'late' kinds are appended.

## Changing it
### Adding a new built-in entity type
1. Define the entity creation logic (e.g., using `SpriteEntities.shape` or a new factory method).
2. Add a new entry to the `builtIn` array within `EntityCreatorService`, using `this.kind(...)` to wrap the creation logic.
3. Ensure the `EntityGroup` and necessary metadata (path, description) are correctly defined.

### Implementing a custom entity that uses `add` instead of `create`
1. Define the entity in the `builtIn` array using `this.kind(...)`.
2. Set the `create` function to return `null` (or a placeholder) and provide an `add` function that encapsulates the creation/placement logic.
3. Ensure the `add` function correctly handles the `parent` parameter as required by the `EntityKind` contract.

### Modifying terrain placement logic
1. Adjust the logic within `besideOthers` if the placement rule needs to change (e.g., placing over existing terrain instead of beside).
2. If the placement logic relies on external state, ensure that `editor.scene?.objects` is correctly populated before calling `besideOthers`.

## Contracts & pitfalls
- The `add` method relies on `kind.create()` returning a valid `SceneEntity` or `null` if creation is aborted (e.g., user cancels a dialog).
- `ontoPlane` assumes that if `entity` is a `Camera`, it should be placed 10 units in front of its 2D XY position.
- The `ordered` function's logic for 2D vs 3D entity priority is rigid; changing this requires modifying the `late` set definition.
- `freeName` relies on `EntityTree.uniqueName` to prevent naming collisions based on current scene objects.
- Terrain creation methods (`flatTerrain`, `heightmapTerrain`) rely on external dialogs (`terrainDialog.ask()`, `files.pick()`) returning non-null values to proceed.

## Configuration
No configuration.
