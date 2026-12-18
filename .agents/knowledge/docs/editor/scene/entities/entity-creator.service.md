# EntityCreatorService (`src/editor/scene/entities/entity-creator.service.ts`)

This service manages the registration and creation logic for all types of entities that can be added to a scene, including primitives, audio emitters, and various terrain types.

## Look here to
- How to register a custom entity type for the editor menu?
- Where is the logic to place a newly created entity relative to existing ones?
- How do I trigger the creation of a terrain entity, either flat or heightmap based?
- What is the flow for adding an entity to the scene after creation?
- How are built-in entities like primitives and sound emitters defined?

## Not here
- The specific implementation details of how a primitive is created: see [editor/scene/entities/primitive-factory.ts](/editor/scene/entities/primitive-factory.md).
- The logic for naming entities uniquely within the scene: see [editor/scene/entities/entity-tree.ts](/editor/scene/entities/entity-tree.md).
- The specific UI interaction for terrain creation prompts: see [editor/terrain/creation/terrain-dialog.service.ts](/editor/terrain/creation/terrain-dialog.service.md).
- The core scene management and entity addition: see [editor/core/editor.service.ts](/editor/core/editor.service.md).

## How it works
### Adding a standard entity
1. Call `EntityCreatorService.add(kind, parent)` with an `EntityKind`.
2. Retrieve the current scene from `this.editor.scene`.
3. Execute `kind.create()` to generate the `entity` (which might be asynchronous).
4. Check if `entity` was successfully created and if the scene reference is still valid.
5. Determine if the entity should be placed in front of the camera (`FrontPlacement.place`) unless the entity group is 'terrain'.
6. Add the `entity` to the scene using `scene.addEntity(entity)`.
7. If a `parent` was provided and is in the scene, set the entity's parent transform.
8. Record the creation event in history using `this.ops.added()`.

### Creating a flat terrain entity
1. Call `EntityCreatorService.flatTerrain()` which invokes `this.terrainDialog.ask()` to get options.
2. If options are returned, `TerrainFactory.createEntity` is called to create the entity using `TerrainFactory.flatGrid(options)`.
3. The resulting entity is placed beside existing terrain using `besideOthers()`.

### Creating a heightmap terrain entity
1. Call `EntityCreatorService.heightmapTerrain()` which first calls `this.files.pick()` to select a file.
2. If a file is selected, `this.files.load(file)` reads the data.
3. `this.terrainDialog.askHeightmap()` prompts for further configuration using the loaded data.
4. If configuration is accepted, `TerrainFactory.createEntity` creates the entity using `HeightmapTerrain.grid(loaded, options)`.
5. The terrain's `TerrainBehaviour` is retrieved, and the loaded data/options are registered in `heightmapSources`.
6. The entity is placed beside existing terrain using `besideOthers()`.

## Changing it
### Adding a new built-in entity type
1. Define the entity's metadata (group, name, path, description).
2. Implement the creation function, ensuring it returns `SceneEntity | null | Promise<SceneEntity | null>`.
3. Add a new entry to the `builtIn` array within `EntityCreatorService`.

### Modifying terrain placement logic
1. Change the condition within `EntityCreatorService.add()` that checks `kind.group !== 'terrain'` to alter when `FrontPlacement.place` is called.
2. If the placement logic changes, review [editor/scene/entities/front-placement.ts](/editor/scene/entities/front-placement.ts) to ensure compatibility.

## Contracts & pitfalls
- The `kind.create()` function must return `null` if the user cancels creation (e.g., file picker cancellation).
- `EntityCreatorService.add()` relies on `this.editor.scene` being available and consistent; if the scene changes between checking and creating, the operation might fail or behave unexpectedly.
- Terrain entities are explicitly handled to be placed beside others (`besideOthers`), overriding the default front-placement logic.
- The `heightmapTerrain` flow requires successful file picking and subsequent dialog confirmation to proceed past the `null` checks.

## Configuration
No configuration.
