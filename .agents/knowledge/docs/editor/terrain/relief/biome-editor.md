# BiomeEditor (`src/editor/terrain/relief/biome-editor.ts`)

This file provides static utilities for creating, modifying, and comparing configurations of terrain biomes within the editor context.

## Look here to
- How do I create a default starting point for biome options?
- How can I add a new biome layer while ensuring correct boundary adjustments?
- Where can I find the default color palette for biomes?
- How is the `upTo` boundary recalculated when updating a biome's properties?
- How do I toggle a specific terrain generation layer inclusion for a biome?
- What are the predefined adjustable parameters for biome generation (like 'scale' or 'height')?

## Not here
- The definition of `BiomeOptions` or `TerrainBiome` structures (these are imported from `omega-game-engine`).
- The implementation of `Biomes.clone` or `Biomes.make` (these are imported from `omega-game-engine`).
- The core logic for terrain generation itself (this is handled by the engine, referenced via `omega-game-engine`).

## How it works
### Creating a default biome configuration
1. Call `BiomeEditor.starting()` to return the initial biome configuration derived from `Biomes.defaults()`.

### Adding a new biome layer
1. Check if `o.biomes.length` is less than `MAX_BIOMES`. If not, return `o`.
2. Clone the input options `o` into `out`.
3. If `k > 0`, calculate the start boundary for the new biome: `start = k > 1 ? out.biomes[k - 2].upTo : 0`.
4. Set the new biome's `upTo` to `start + (1 - start) / 2`.
5. Push a new biome created via `Biomes.make` (using a placeholder name and a color from `BIOME_COLORS[k % BIOME_COLORS.length]`) onto `out.biomes`.
6. Return `out`.

### Removing a biome layer
1. Check if `o.biomes.length` is greater than 1. If not, return `o`.
2. Clone the input options `o` into `out`.
3. Remove the biome at index `k` using `out.biomes.splice(k, 1)`.
4. Set the `upTo` of the last remaining biome to `1`.
5. Return `out`.

### Modifying a specific biome's properties
1. Clone the input options `o` into `out`.
2. Apply the `change` partial to `out.biomes[k]`.
3. Iterate through all biomes (`i` from 0 to `n-1`):
    a. Calculate the lower bound `lo`: `i > 0 ? out.biomes[i - 1].upTo + 0.02 : 0.02`.
    b. Calculate the upper bound `hi`: `1 - (n - 1 - i) * 0.02`.
    c. Set `out.biomes[i].upTo` to `1` if it is the last biome (`i === n - 1`), otherwise set it to the minimum of the maximum of `out.biomes[i].upTo`, `lo`, and `hi`.
4. Return `out`.

### Toggling a biome layer inclusion
1. Retrieve the biome `b` at index `k`.
2. Determine the layer list: if `b.layers` exists, use a copy; otherwise, create a list of all available layers up to `layerCount - 1`.
3. Find the index `at` of the target `layer` in the list.
4. If `at >= 0`, remove the layer from the list; otherwise, append the layer.
5. Sort the resulting list.
6. Check if the list contains all possible layers (`all`).
7. Clone `o` into `out`.
8. Set `out.biomes[k].layers` to `undefined` if `all` is true, otherwise set it to the sorted list.
9. Return `out`.

## Changing it
### Adjusting biome layer boundaries on update
1. Modify the logic within `BiomeEditor.update` to change how `lo` or `hi` are calculated, potentially by referencing a different boundary calculation function.
2. Ensure that any external system relying on the precise `upTo` values (e.g., the terrain generation system) is aware of the new boundary logic.

### Limiting the maximum number of biomes
1. Change the constant `MAX_BIOMES` definition (if it were defined here, but since it's imported, this requires checking `omega-game-engine` definitions).
2. If `MAX_BIOMES` is a local constant, update it and verify that `BiomeEditor.add` respects the new limit.

## Contracts & pitfalls
- The `upTo` boundaries in `BiomeOptions` are tightly coupled; modifying one biome's properties via `BiomeEditor.update` automatically recalculates all boundaries, which must be respected by any downstream consumer.
- `BiomeEditor.add` relies on the previous biome's `upTo` value (`out.biomes[k - 2].upTo`) to place the new biome, which assumes sequential, valid biome definitions.
- `BiomeEditor.remove` assumes that removing a biome should result in the final biome having an `upTo` of exactly `1`.
- `BiomeEditor.same` relies on `JSON.stringify` for comparison, which is sensitive to property order and null/undefined representation.

## Configuration
No configuration.
