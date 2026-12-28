# TerrainStates (`src/editor/terrain/history/terrain-state.ts`)

This file provides static methods to serialize and deserialize the state of a `TerrainBehaviour` into manageable components (`TerrainSettingsState` and `TerrainGround`) for history tracking and restoration.

## Look here to
- How to extract the non-ground-related settings from a `TerrainBehaviour` instance.
- What the exact criteria are for determining if two `TerrainGround` states are identical.
- How to apply a saved `TerrainSettingsState` and `TerrainGround` back onto an existing `TerrainBehaviour`.
- Where to find the list of settings that are considered "plain" and restored directly.

## Not here
- The definition of `TerrainBehaviour` or its properties (e.g., `relief`, `material`).
- The implementation details of `LivePatch.same()`, which is used for comparison.
- The definition of `TerrainGrid` or `TerrainChunkData` used within `TerrainGround`.

## How it works
### Extracting Terrain Settings
1. Call `TerrainStates.settings(terrain)` to extract `active`, `castShadows`, `colliders`, `friction`, `caveSpacing`, `lodDistances`, `relief`, and the `material` structure from the input `terrain`.

### Extracting Terrain Ground
1. Call `TerrainStates.ground(terrain)` to construct `TerrainGround` by taking the `grid` and `caves` from `terrain`, and mapping the biomes from all chunks in `grid.all()`.

### Restoring State
1. Call `TerrainStates.restore(terrain, wanted, ground)` to apply changes.
2. This first updates the "plain" settings from `wanted` onto `terrain` using the `PLAIN` array.
3. It checks if `terrain.relief` differs from `wanted.relief` using `LivePatch.same` and updates it if necessary.
4. It calls `TerrainStates.restoreMaterial(terrain, wanted.material)` to handle material updates.
5. It checks if the current ground state differs from `ground` using `TerrainStates.sameGround` and calls `TerrainStates.restoreGround(terrain, ground)` if necessary.

### Restoring Material
1. `TerrainStates.restoreMaterial` checks if the texture representations of the layers (`pictures(material.layers)`) differ from the wanted state using `LivePatch.same`.
2. It checks if `material.triplanar` differs from `wanted.triplanar`.
3. It merges `wanted` into `material` using `Object.assign(material, wanted)`.
4. It calls `material.changed(textures)` and, if `recompile` is true, calls `terrain.recompile()`.

### Restoring Ground
1. `TerrainStates.restoreGround` first checks if the `terrain.grid` is different from the saved `grid`.
2. If the grids are different, it removes chunks from the current `grid` that are not in the saved `chunks`.
3. If the grids are not replaced, it calls `terrain.sync()`.
4. It iterates through the saved `chunks` and puts them into the current `grid` if they are missing or different.
5. It iterates through saved `chunks` to set their `biome` and increment `heightVersion`.
6. If the grids were not replaced, it calls `terrain.sync()` again.
7. If the grids were replaced, it calls `terrain.replaceGrid(grid)` and sets `terrain.caves`.

## Changing it
### Modifying how terrain chunks are synchronized during restoration
1. Modify `TerrainStates.restoreGround` to change the logic within the loop that iterates over `chunks` to update `c.biome` or `c.heightVersion`.
2. Ensure that any changes to chunk state are reflected correctly by calling `terrain.sync()` or `terrain.replaceGrid()` as appropriate based on the `replaced` flag.

## Contracts & pitfalls
- `TerrainStates.sameGround` relies on chunk identity (`a.grid === b.grid`) and exact biome matching for equality.
- `TerrainStates.restore` assumes that if `LivePatch.same` returns false for relief or material textures, the corresponding update should proceed.
- `TerrainStates.restoreGround` has specific logic: if `terrain.grid !== grid`, the grid is replaced entirely, otherwise, `terrain.sync()` is called.
- The `PLAIN` array dictates which properties are restored via direct assignment; other properties must use the dedicated `restoreMaterial` or `restoreGround` methods.

## Configuration
No configuration.
