# Terrain Factory (`src/editor/scene/terrain-factory.ts`)

This file manages the creation and manipulation of terrain geometry, supporting both heightmap-derived terrain and procedurally generated flat terrain within the editor scene.

## Look here to
- how to convert a loaded file (PNG/JPG/R16/RAW) into a usable `Heightmap` object
- what parameters control the chunking and resolution when generating terrain from a heightmap
- how to create a new, flat terrain grid with specific chunk sizes and resolutions
- how to replace the existing blocks of a `TerrainBehaviour` with a new heightmap grid
- what the `MAX_HEIGHTMAP_CHUNKS` limit imposes on heightmap terrain generation

## Not here
- the definition of `TerrainGrid` or `TerrainBehaviour` itself ([omega-game-engine]).
- the specific implementation of heightmap smoothing or raw data conversion ([omega-game-engine]).
- the global state management for terrain sources, which is tracked via `heightmapSources` (internal to this module).

## How it works
### Generating Terrain from Heightmap
1. Call `loadHeightmapFile(file)` to read a file, which determines if it's 8-bit (image) or 16-bit (raw) and returns a `LoadedHeightmap`.
2. Call `defaultHeightmapOptions(loaded)` to derive initial `HeightmapTerrainOptions` based on the loaded map's bit depth.
3. Call `planHeightmapTerrain(map, options)` to calculate the optimal `chunksX` and `chunksZ` based on the map's aspect ratio, constrained by `MAX_HEIGHTMAP_CHUNKS`.
4. Call `heightmapGrid(loaded, options)`:
    a. It first calls `planHeightmapTerrain` to get the plan.
    b. It initializes a `TerrainGrid` using the plan's settings.
    c. It iterates over the calculated chunks to populate the grid.
    d. It imports the heightmap data into the grid using `importHeightmap`, applying smoothing if requested.
    e. It widens the `heightRange` of the grid by a padding factor before returning the `TerrainGrid`.
5. Finally, `createTerrainEntity(gl, name, grid)` wraps the resulting `TerrainGrid` into a `SceneEntity` using a `TerrainBehaviour`.

### Generating Flat Terrain
1. Call `clampNewTerrain(options)` to validate and adjust input `NewTerrainOptions` against limits like `MAX_NEW_TERRAIN_SIDE` and `MAX_NEW_TERRAIN_CHUNKS`.
2. Call `newTerrainGrid(options)`:
    a. It first calls `clampNewTerrain` on the input options.
    b. It initializes a `TerrainGrid` using the clamped options for size and resolution.
    c. It iterates over the calculated chunks to populate the grid.
    d. It returns the `TerrainGrid`.
3. The resulting `TerrainGrid` is then passed to `createTerrainEntity` to form a `SceneEntity`.

### Rebuilding Terrain
1. Call `rebuildTerrain(terrain, grid)`:
    a. It iterates over all existing blocks in `terrain.grid` and removes them.
    b. It calls `terrain.sync()` and clears `terrain.caves` and `terrain.history`.
    c. It replaces `terrain.grid` with the provided new `grid`.
    d. It calls `terrain.sync()` and `terrain.applyLod()` to finalize the update.

## Changing it
### Adjusting Heightmap Chunking Limits
1. Modify the constant `MAX_HEIGHTMAP_CHUNKS` in `src/editor/scene/terrain-factory.ts`.
2. If the change affects performance expectations, review the logic inside `planHeightmapTerrain` to see how the resolution scaling (`resolution = 256`) is triggered.

### Changing Default Terrain Generation Parameters
1. Modify the constants `NEW_TERRAIN_DEFAULT`, `NEW_TERRAIN_CHUNK_SIZES`, or `NEW_TERRAIN_RESOLUTIONS` in `src/editor/scene/terrain-factory.ts`.
2. If the clamping logic needs refinement, adjust the `MAX_NEW_TERRAIN_SIDE` constant and the logic within `clampNewTerrain`.

### Modifying Heightmap Loading Behavior
1. Change the file extension check in `loadHeightmapFile` if support for new file types is required.
2. If the handling of 8-bit vs 16-bit data needs alteration, modify the logic within `loadHeightmapFile` or the associated conversion functions in `omega-game-engine`.

## Contracts & pitfalls
- `planHeightmapTerrain` assumes that if the aspect ratio calculation results in a zero denominator, the fallback `Math.max(map.width - 1, 1)` handles it safely.
- `heightmapGrid` widens the height range by a fixed percentage (`0.25`) of the range difference, which might be too aggressive for very narrow height ranges.
- `clampNewTerrain` uses `nearest` to select chunk sizes/resolutions, which is a rounding heuristic and not an exact match.
- `rebuildTerrain` explicitly clears `terrain.caves` and `terrain.history`; any external system relying on these being preserved during a rebuild will fail.

## Configuration
No configuration.
