# HeightmapTerrain (`editor/terrain/heightmap/heightmap-terrain.ts`)

This file defines the logic for converting raw heightmap data into a structured `TerrainGrid` suitable for rendering and interaction within the game engine.

## Look here to
- determine the optimal chunk dimensions (`chunksX`, `chunksZ`) when generating terrain from a heightmap.
- find the default `HeightmapTerrainOptions` based on the properties of a `LoadedHeightmap`.
- understand how the final `TerrainGrid` height range is padded after generation.
- see how the terrain generation process is initiated using `HeightmapTerrain.grid`.

## Not here
- The definition of `LoadedHeightmap` or its internal `map` structure (see `./heightmap-file.service.md`).
- The core logic for terrain settings defaults (see `omega-game-engine`).
- The implementation of heightmap smoothing (see `omega-game-engine`).

## How it works
### Planning the Terrain Grid
1. Call `HeightmapTerrain.plan(map, options)` to determine the required `HeightmapTerrainPlan`.
2. Calculate aspect ratio based on `map.height` and `map.width`.
3. Attempt to calculate chunk dimensions using a resolution of 128.
4. If the resulting chunk count exceeds `MAX_HEIGHTMAP_CHUNKS`, recalculate using a resolution of 256.
5. If the count still exceeds the limit, scale both `chunksX` and `chunksZ` proportionally by a factor derived from `MAX_HEIGHTMAP_CHUNKS`.
6. Construct and return `HeightmapTerrainPlan` containing `TerrainSettings` (including resolution and size) and chunk counts.

### Generating the Terrain Grid
1. Call `HeightmapTerrain.plan(loaded.map, options)` to get the `HeightmapTerrainPlan`.
2. Instantiate a new `TerrainGrid` using the plan's settings.
3. Iterate from `cx = 0` to `plan.chunksX - 1` and `cz = 0` to `plan.chunksZ - 1`, calling `grid.add(cx, cz)` for each chunk.
4. Apply the heightmap data to the grid using `Heightmaps.toTerrain`, applying smoothing if `options.smooth` is true.
5. Calculate padding based on the height range (`hi - lo`) and apply it to `grid.settings.heightRange`.
6. Return the finalized `TerrainGrid`.

## Changing it
### Adjusting Chunk Size Limits
1. Modify the constant `MAX_HEIGHTMAP_CHUNKS` to change the maximum allowed number of chunks.
2. If the change affects rendering performance, review the logic within `HeightmapTerrain.plan` to see how resolution scaling is triggered.

### Changing Terrain Defaults
1. Modify `HeightmapTerrain.defaults` to alter the initial `width`, `minHeight`, or `maxHeight` derived from a `LoadedHeightmap`.
2. Ensure any downstream systems relying on the default height range are compatible with the new values.

## Contracts & pitfalls
- The `heightmapSources` WeakMap stores session-specific data; it is not persistent across scene loads.
- The chunk calculation in `HeightmapTerrain.plan` prioritizes keeping the aspect ratio correct while respecting `MAX_HEIGHTMAP_CHUNKS`.
- The final height range in `HeightmapTerrain.grid` is intentionally widened by a padding factor (`Math.max(32, (hi - lo) * 0.25)`) to allow for brush modifications later.
- The `TerrainGrid` is populated by iterating over the calculated `chunksX` and `chunksZ` from the plan.

## Configuration
No configuration.
