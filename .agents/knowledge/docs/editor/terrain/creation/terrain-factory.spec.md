# terrain-factory.spec.ts (`src/editor/terrain/creation/terrain-factory.spec.ts`)

This file contains unit tests verifying the behavior of terrain generation logic, specifically focusing on how heightmaps are planned, gridded, and how terrain options are clamped.

## Look here to
- verify how `HeightmapTerrain.plan` calculates chunk dimensions from a heightmap
- test the constraints applied by `TerrainFactory.clampOptions` on terrain settings
- check the output of `HeightmapTerrain.grid` when converting a loaded heightmap to a grid
- confirm the `ramp` function correctly generates a linear height gradient
- ensure `TerrainFactory.flatGrid` correctly constructs a grid based on chunk counts

## Not here
- The implementation details of `TerrainFactory` or `HeightmapTerrain` (the actual logic being tested)
- The definition of `Heightmap` or `LoadedHeightmap` structures
- The definition of `MAX_NEW_TERRAIN_CHUNKS` or `MAX_HEIGHTMAP_CHUNKS`

## How it works
### Testing Heightmap Planning (`HeightmapTerrain.plan`)
1. Call `HeightmapTerrain.plan(ramp(width, height), options)` using a generated heightmap and configuration options.
2. Assert that `plan.chunksX` and `plan.chunksZ` match expected values based on input dimensions and options.
3. Assert that `plan.settings.resolution` and `plan.settings.size` are set correctly, often defaulting to 128 or 256 based on input size.

### Testing Heightmap Gridding (`HeightmapTerrain.grid`)
1. Create a mock `LoadedHeightmap` using `ramp(257, 257)`.
2. Call `HeightmapTerrain.grid(loaded, options)` to generate the grid.
3. Assert the resulting `grid.count` and verify vertex height calculations at specific coordinates against expected values derived from the ramp function.

### Testing Terrain Factory Grid Creation (`TerrainFactory.flatGrid`)
1. Call `TerrainFactory.flatGrid` providing explicit `chunkSize`, `resolution`, `chunksX`, and `chunksZ`.
2. Assert the resulting grid's `count` and verify that specific coordinates are defined or undefined as expected.

### Testing Option Clamping (`TerrainFactory.clampOptions`)
1. Call `TerrainFactory.clampOptions` with various inputs (e.g., non-standard sizes, zero/NaN chunk counts).
2. Assert the returned object conforms to expected safe values, respecting `MAX_NEW_TERRAIN_CHUNKS`.

## Changing it
### Adjusting Chunk Size/Resolution Defaults
1. Modify the `options` object used in the tests (e.g., change `options = { width: 512, minHeight: 0, maxHeight: 100, smooth: false }`).
2. Update the assertions in the tests to reflect the new expected behavior for `plan.settings.resolution` or `plan.settings.size`.

### Changing Chunk Count Limits
1. Modify the constant `MAX_NEW_TERRAIN_CHUNKS` (if this file were the source of truth for it, though it references it).
2. Update the assertions in the test case involving `big` to reflect the new maximum allowed chunk product.

## Contracts & pitfalls
- The `ramp` function assumes `width > 1` for correct linear scaling; if `width` is 1, division by zero or incorrect scaling may occur.
- `HeightmapTerrain.plan` relies on `MAX_HEIGHTMAP_CHUNKS` to cap the total number of chunks; exceeding this limit results in a specific, bounded outcome.
- `TerrainFactory.clampOptions` enforces specific minimums (e.g., `chunksX: 1`, `chunksZ: 1`) when inputs are zero or NaN.

## Configuration
No configuration.
