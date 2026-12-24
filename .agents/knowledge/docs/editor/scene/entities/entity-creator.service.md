# EntityCreatorService (`src/editor/scene/entities/entity-creator.service.ts`)

This service manages the catalog and creation logic for all entities that can be added to a scene, including built-in types, primitives, and project-specific assets like terrain and UI elements.

## Look here to
- How to register a custom entity type that is not built-in?
- Where is the logic for ordering entities based on whether the current view is 2D or 3D?
- How to create a terrain entity using a heightmap file?
- What are the specific steps to add a new entity to the scene via the UI?
- How do I ensure a newly created entity gets a unique name within the scene?

## Not here
- The specific implementation details of how a `SceneEntity` is instantiated from JSON data (see `ObjectInstanciator`).
- The definition of `EntityKind` or `EntityGroup` types (see `src/editor/scene/entities/entity-creator.service.ts`).
- The logic for placing entities relative to the camera or existing objects (see `editor/scene/entities/front-placement.ts` and `editor/scene/entities/entity-tree.ts`).

## How it works
### Creating Built-in Entities
1. The service initializes `this.builtIn` by mapping predefined entity types (like sprites, cameras, lights) using the private `kind` helper.
2. For terrain, it calls `flatTerrain()` or `heightmapTerrain()` which interact with dialogs and file services to create the appropriate entity.
3. UI entities are created by mapping `UI_KINDS` via `uiKind` and using `UiEntitiesService.add`.

### Retrieving All Available Kinds
1. The `kinds()` method first retrieves metadata for all registered entities of type `Entity` and `Light` using `ObjectInstanciator.getMetadata`.
2. It filters out hidden entities defined in `HIDDEN`.
3. It combines `this.builtIn` with the registered entities, applying ordering based on `this.projectSettings.is2D()`.
4. Registered entities are mapped into `EntityKind` objects, using `ObjectInstanciator.instanciateObjectFromJsonData` for creation.

### Adding an Entity to the Scene
1. The `add` method checks if the `kind` has an `add` function; if so, it executes it directly.
2. Otherwise, it attempts to create the entity via `kind.create()`.
3. If creation succeeds, it checks if the scene is still valid.
4. It determines placement: if no parent is provided and the group is not 'terrain', it calls `FrontPlacement.place`.
5. If no parent and the group is '2d', it calls `EntityCreatorService.ontoPlane`.
6. The entity is added to the scene via `scene.addEntity(entity)`.
7. If a parent was provided, the entity's transform is set to be a child of the parent.
8. Finally, `this.ops.added` is called to log the creation event.

### Creating Flat Terrain
1. `flatTerrain()` calls `this.terrainDialog.ask()` to get creation options.
2. If options exist, it calls `TerrainFactory.createEntity` using `TerrainFactory.flatGrid(options)`.
3. The resulting entity is placed beside existing objects using `besideOthers`.

### Creating Heightmap Terrain
1. `heightmapTerrain()` calls `this.files.pick()` to select a file.
2. If a file is picked, it loads the file using `this.files.load(file)` and asks for terrain parameters via `this.terrainDialog.askHeightmap`.
3. If parameters are provided, `TerrainFactory.createEntity` is called using `HeightmapTerrain.grid(loaded, options)`.
4. The resulting terrain entity is checked for a `TerrainBehaviour`, and if found, the source data is registered in `heightmapSources`.
5. The entity is placed beside existing objects using `besideOthers`.

## Changing it
### Adding a new built-in entity type
1. Define the entity's creation logic (e.g., a new factory function).
2. Call `this.kind()` within the `builtIn` array initialization, providing the group, name, path, description, and the creation function.
3. Ensure the entity's metadata is correctly reflected in `ClassMetadata` if it needs to be discoverable by `ObjectInstanciator`.

### Modifying 2D entity placement logic
1. Modify the `EntityCreatorService.ontoPlane` static method to change how the entity's position or rotation is set.
2. If the change affects how 3D entities are treated, review `EntityCreatorService.ordered` to ensure the new entity group is placed correctly relative to 2D/3D filtering.

### Changing terrain placement behavior
1. Modify `TerrainPlacement.placeNew` (in `editor/terrain/creation/terrain-placement.ts`) if you want terrain to overlap instead of being beside others.
2. If you change the terrain creation flow, update the logic within `flatTerrain()` or `heightmapTerrain()` to reflect the new placement requirements.

## Contracts & pitfalls
- The `add` method relies on `this.editor.scene` being available; if it is null, creation fails early.
- `EntityCreatorService.ontoPlane` assumes that if an entity is a `Camera`, it should be placed 10 units in front of its XY position.
- The `ordered` static method defines strict precedence: 2D projects prioritize 'empty'/'2d' first, while 3D projects prioritize non-late groups first.
- Terrain creation (`flatTerrain` and `heightmapTerrain`) relies on external dialog services (`TerrainDialogService`) returning non-null options to proceed.
- `freeName` relies on `EntityTree.uniqueName` to prevent name collisions based on the current scene objects.

## Configuration
No configuration.
