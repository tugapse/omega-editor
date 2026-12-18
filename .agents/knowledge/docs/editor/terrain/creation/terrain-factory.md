# TerrainFactory (`editor/terrain/creation/terrain-factory.ts`)

This file is responsible for constructing various terrain structures, including flat grids, and creating the associated scene entities and behaviors within the editor.

## Look here to
- how to create a new flat terrain grid given specific size and resolution parameters
- what constraints apply to `chunksX` and `chunksZ` when creating terrain
- how to replace the existing blocks of a `TerrainBehaviour` with a new `TerrainGrid` from a heightmap
- what parameters are used when creating a `SceneEntity` with terrain behavior
- what the default values are for terrain creation options

## Not here
- the definition of `SceneEntity` or `TerrainBehaviour` itself (see `omega-game-engine`)
- the implementation details of `TerrainGrid` (see `omega-game-engine`)
- the internationalization setup (see [i18n/i18n.md](/i18n/i18n.md))

## How it works
### Creating a Flat Terrain Grid
1. Call `TerrainFactory.flatGrid(options)` to start the process.
2. `flatGrid` first calls `TerrainFactory.clampOptions(options)` to validate and constrain the input `options`.
3. `clampOptions` uses helper functions to round and limit `chunkSize` to `NEW_TERRAIN_CHUNK_SIZES`, `resolution` to `NEW_TERRAIN_RESOLUTIONS`, and limits `chunksX` and `chunksZ` based on `MAX_NEW_TERRAIN_SIDE` and `MAX_NEW_TERRAIN_CHUNKS`.
4. A new `TerrainGrid` is instantiated using `DEFAULT_TERRAIN_SETTINGS`, incorporating the clamped size and resolution.
5. Nested loops iterate from `cx = 0` to `o.chunksX - 1` and `cz = 0` to `o.chunksZ - 1`, calling `grid.add(cx, cz)` for each coordinate to populate the grid.
6. The resulting `TerrainGrid` is returned.

### Creating a Terrain Entity
1. Call `TerrainFactory.createEntity(gl, name, grid?)`.
2. A `SceneEntity` is instantiated using `SceneEntity.instanciate(name)`.
3. A `TerrainBehaviour` is created, using `grid.settings` if a `grid` is provided, otherwise using `undefined`.
4. If a `grid` is provided, it is assigned to `terrain.grid`.
5. The `TerrainBehaviour` is added to the `SceneEntity` using `entity.addBehaviour(terrain)`.
6. The configured `SceneEntity` is returned.

### Rebuilding Terrain from Heightmap
1. Call `TerrainFactory.rebuild(terrain, grid)` where `terrain` is the existing `TerrainBehaviour` and `grid` is the new `TerrainGrid`.
2. All existing chunks in `terrain.grid` are removed by iterating over `terrain.grid.all()` and calling `terrain.grid.remove(c.cx, c.cz)`.
3. `terrain.sync()` is called to update the state after chunk removal.
4. `terrain.caves` is cleared, and `terrain.history.clear()` is called to reset state related to generation.
5. `terrain.grid` is replaced with the new `grid`.
6. `terrain.sync()` and `terrain.applyLod()` are called to finalize the terrain update.

## Changing it
### Adjusting Terrain Size Limits
1. Modify the constant `MAX_NEW_TERRAIN_SIDE` or `MAX_NEW_TERRAIN_CHUNKS` to change the global limits for terrain dimensions.
2. If the change affects how chunk sizes are selected, update the arrays `NEW_TERRAIN_CHUNK_SIZES` or `NEW_TERRAIN_RESOLUTIONS`.
3. Test the `TerrainFactory.clampOptions` logic to ensure the new limits are correctly enforced.

### Changing Default Terrain Parameters
1. Modify the `DEFAULT_TERRAIN_SETTINGS` object imported from `omega-game-engine` if you wish to alter the base settings used in `TerrainFactory.flatGrid`.
2. If you want a different default for a specific terrain type, update the `NEW_TERRAIN_DEFAULT` constant.

## Contracts & pitfalls
- `chunkSize` must be one of the values in `NEW_TERRAIN_CHUNK_SIZES` after being processed by `clampOptions`.
- `resolution` must be one of the values in `NEW_TERRAIN_RESOLUTIONS` after being processed by `clampOptions`.
- The logic in `clampOptions` prioritizes limiting `chunksZ` if the total chunk count exceeds `MAX_NEW_TERRAIN_CHUNKS` when `chunksX` is fixed.
- When calling `TerrainFactory.rebuild`, the existing `TerrainBehaviour` retains its layers, painting rules, and plants even after the grid is replaced.
- `TerrainFactory.createEntity` relies on `omega-game-engine` for the core functionality of `SceneEntity` and `TerrainBehaviour`.

## Configuration
No configuration.
