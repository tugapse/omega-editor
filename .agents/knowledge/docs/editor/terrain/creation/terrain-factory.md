# TerrainFactory (`src/editor/terrain/creation/terrain-factory.ts`)

This file is responsible for creating and manipulating terrain structures, including generating flat terrain grids and wrapping them into scene entities.

## Look here to
- How to create a new flat terrain grid given specific size and resolution parameters?
- What are the constraints on `chunkSize`, `resolution`, and the number of chunks (`chunksX`, `chunksZ`) when creating terrain?
- How to convert a generated `TerrainGrid` into a visible `SceneEntity` in the scene?
- How to update an existing terrain's blocks using a new heightmap grid?

## Not here
- The definition of `SceneEntity`: handled by `omega-game-engine`.
- The definition of `TerrainBehaviour`: handled by `omega-game-engine`.
- The implementation details of language scoping: handled by `i18n/i18n.ts`.

## How it works
### Creating a Terrain Grid
1. Call `TerrainFactory.clampOptions(options)` to validate and constrain raw input options against defined limits (`MAX_NEW_TERRAIN_SIDE`, `MAX_NEW_TERRAIN_CHUNKS`).
2. Call `TerrainFactory.flatGrid(options)`:
    a. The clamped options are used to initialize a `TerrainGrid` using `DEFAULT_TERRAIN_SETTINGS`.
    b. The grid is populated by iterating `chunksX` and `chunksZ` times, calling `grid.add(cx, cz)` for each coordinate.
    c. The resulting `TerrainGrid` is returned.

### Creating a Terrain Entity
1. Call `TerrainFactory.createEntity(gl, name, grid)`:
    a. A new `SceneEntity` is instantiated using `SceneEntity.instanciate(name)`.
    b. A `TerrainBehaviour` is created, using the grid's settings if a `grid` is provided.
    c. If a `grid` is provided, it is assigned to the `TerrainBehaviour` instance.
    d. The `TerrainBehaviour` is added to the `SceneEntity`.
    e. The final `SceneEntity` is returned.

### Rebuilding Existing Terrain
1. Call `TerrainFactory.rebuild(terrain, grid)`:
    a. The existing `terrain.caves` are cleared.
    b. `terrain.replaceGrid(grid)` updates the terrain data.
    c. `terrain.applyLod()` is called to finalize the LOD application.

## Changing it
### Adjusting Terrain Size Limits
1. Modify the constant `MAX_NEW_TERRAIN_SIDE` or `MAX_NEW_TERRAIN_CHUNKS` in this file.
2. If changing these limits affects how `clampOptions` behaves, review the logic within `clampOptions` to ensure the constraints are correctly applied.

### Changing Default Terrain Parameters
1. Modify the `NEW_TERRAIN_DEFAULT` object to change the default `chunkSize`, `resolution`, or chunk counts.
2. If changing the allowed values, update `NEW_TERRAIN_CHUNK_SIZES` or `NEW_TERRAIN_RESOLUTIONS` accordingly.

## Contracts & pitfalls
- The `clampOptions` function enforces that `chunksX * chunksZ` must not exceed `MAX_NEW_TERRAIN_CHUNKS`, prioritizing the reduction of `chunksZ` if the limit is breached.
- `flatGrid` uses `Math.min(Math.max(o.resolution, 64), 256)` to determine the `splatResolution`, which is a hardcoded constraint on the grid initialization.
- `rebuild` assumes that the `TerrainBehaviour` instance passed in is valid and that `terrain.replaceGrid(grid)` and `terrain.applyLod()` are safe to call.

## Configuration
No configuration.
