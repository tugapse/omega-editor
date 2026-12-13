# terrain-generator.spec.ts (`editor/scene/terrain-generator.spec.ts`)

This file contains unit tests for the functions exported by `terrain-generator`, verifying behavior related to relief presets, biome manipulation, and terrain preview generation.

## Look here to
- verify how `reliefFrom` handles null or incomplete input data for terrain relief.
- confirm that applying a preset via `withPreset` correctly overrides settings while preserving the seed.
- check the constraints on settings within `RELIEF_PRESETS` against `RELIEF_GROUPS`.
- see how `formatReliefValue` converts raw numerical values into display strings for different field types.
- understand the expected sequence and constraints when modifying biomes using `setBiome`, `addBiome`, and `removeBiome`.
- confirm the logic for `toggleBiomeLayer` when toggling layers on and off.
- verify the expected output structure and color tinting when calling `reliefPreview`.
- check the boundary conditions and expected results for `freeCells` and `freeCellOnRay` when simulating terrain interaction.

## Not here
- The definition or implementation of `TerrainBehaviour` from `omega-game-engine`.
- The core logic of terrain editing actions, which are tested via the imported behaviour (`@editor/behaviours/scene-editor/terrain-edit.behaviour.ts`).
- The actual implementation details of biome manipulation, which are tested here but defined in `./terrain-generator`.

## How it works
### Testing Relief Preset Application
1. Call `withPreset` with a base relief object and a preset name (e.g., 'mountains').
2. Assert that the seed is maintained from the base object.
3. Assert that the relevant settings (like amplitude) match the preset definition.
4. Assert that `matchingReliefPreset` correctly identifies the applied preset name.

### Testing Biome Modification Flow
1. Initialize biomes using `startingBiomes()`.
2. Use `setBiome` to modify a specific biome's properties (e.g., setting `upTo` or `trees`).
3. Use `addBiome` to potentially add a new biome, checking the resulting length constraint (at most four).
4. Use `removeBiome` to delete a biome, checking the resulting length.
5. Use `addBiome` again to verify the system re-normalizes the biome list.
6. Use `sameBiomes` to confirm structural equality against a deep copy and against the initial state.

### Testing Layer Toggling
1. Initialize biomes using `startingBiomes()`.
2. Call `toggleBiomeLayer` to change a layer state.
3. Assert the layer list is updated correctly.
4. Call `toggleBiomeLayer` again on the same layer to assert the layer list reverts to `undefined`.

### Testing Terrain Preview Generation
1. Define an area and initialize biomes using `startingBiomes()`.
2. Modify biome colors for tinting tests.
3. Call `reliefPreview` with default settings and assert the resulting RGBA array structure and color values.
4. Call `reliefPreview` with modified amplitude and assert the resulting array size and height range.

### Testing Free Cell and Ray Intersection
1. Instantiate `TerrainBehaviour` with specific context parameters.
2. Manually populate heights for specific grid cells using `t.grid.add(x, z).heights.fill(...)`.
3. Call `freeCells(t)` and assert the resulting set of free cells matches expectations.
4. Use `freeCellOnRay` with a starting point and direction vector to check for intersections, asserting the returned cell and distance (`t`) are correct.

## Changing it
### Adjusting Preset Constraints
1. Modify the structure or values within `RELIEF_GROUPS` or `RELIEF_PRESETS` in `./terrain-generator`.
2. Update the corresponding assertions in this test file to reflect the new expected ranges or values.

### Modifying Biome Limits
1. Change the maximum number of biomes allowed in `startingBiomes` or the logic within `addBiome`/`removeBiome` in `./terrain-generator`.
2. Update the assertions in this test file that check `b.biomes.length` after adding/removing biomes.

## Contracts & pitfalls
- `RELIEF_DEFAULT` must contain a `ridges` value that is compatible with the range checks performed by `RELIEF_GROUPS`.
- `RELIEF_PRESETS` must ensure that all settings for every field defined in `RELIEF_GROUPS` fall within the `min` and `max` bounds for that field.
- Biome ordering must be maintained strictly by `setBiome` operations; subsequent calls must respect the existing order unless explicitly re-ordered.
- `reliefPreview` assumes the input `biomes` array is structured according to `startingBiomes()` output.

## Configuration
No configuration.
