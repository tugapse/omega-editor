# PropBake (`src/editor/props/bake/prop-bake.ts`)

This file is responsible for executing the "bake" process, converting a prop's recipe (`PropDocument`) into finalized geometric data (`BakedGeometry`) and preparing the input structure for the binary writer (`PropBinInput`).

## Look here to
- How to calculate the final `PropBinInput` structure from baked geometry and textures?
- Where is the logic to determine the number of variants (`MAX_VARIANTS`) for a prop?
- How to generate the `BakedGeometry` (meshes, footprint, collision) from a `PropDocument`?
- What determines the `alphaCutoff` when textures have cutout regions?
- How are the LOD distances calculated for the final binary input?

## Not here
- The definition of the raw mesh data or vertex counting: handled by `../format/prop-vertices.ts` and `../format/prop-vertices`.
- The specific implementation of mesh baking: handled by `./mesh-bake.ts`.
- The definition of the prop recipe structure: handled by `../prop-types.ts`.

## How it works
### Baking Geometry
1. `PropBake.geometry` is called with a `PropDocument` and optional `ModelSources`.
2. It determines the number of variants using `PropBake.variantCount(doc)`.
3. It determines the valid LOD levels using `PropBake.clampInt(doc.lod.levels, 1, MAX_LEVELS)`.
4. It iterates through every variant and LOD level.
5. For each combination, a `GeometryRequest` is created, and `generator.geometry` is called to get raw geometry.
6. `MeshBake.bake` is called on the raw geometry, using `generator.extra` for additional data.
7. After generating all meshes, `MeshBake.bounds` is called on the finest LOD meshes to get height and radius.
8. `generator.rooting` is called to determine `trunk` and `sink` based on the bounds.
9. `PropFootprint` and `PropCollision` are constructed using `PropBake.round` on the calculated values.
10. The final `BakedGeometry` is returned.

### Creating Binary Input
1. `PropBake.binInput` is called with the `PropDocument`, `BakedGeometry`, and optional `BakedTextures`.
2. It calculates the final LOD array (`lod`) by iterating through `doc.lod.distances` and applying clamping/defaulting logic.
3. It constructs the `PropBinInput`, pulling values like `category`, `wind` (from `PropDefaults.wind`), and `doubleSided` (from the generator).
4. `alphaCutoff` is determined by calling `PropBake.alphaCutoff(doc, !!textures.cutout)`.
5. The final structure is assembled, including meshes and textures.

### Calculating Stats
1. `PropBake.stats` iterates over all meshes in `BakedGeometry`.
2. It aggregates triangles (calculated as `indices.length / 3`) and vertices (using `PropVertices.count`) per LOD level into a `Map`.
3. The map values are converted to an array and sorted by LOD before being returned as `BakeStats`.

## Changing it
### Adjusting LOD Level Limits
1. Modify the `MAX_LEVELS` constant in `prop-bake.ts`.
2. Update any consuming code that relies on the upper bound of LOD levels.

### Changing Variant Calculation Logic
1. Modify the logic inside `PropBake.variantCount` to change how it prioritizes generator-defined variants versus document-defined variants.
2. Ensure any change respects the `MAX_VARIANTS` limit.

## Contracts & pitfalls
- The `geometry` method assumes that `generator.geometry` returns valid raw geometry that `MeshBake.bake` can process.
- The `binInput` method relies on `doc.lod.distances` having a structure that allows for sequential calculation of LODs, defaulting to `20 * 2` if distances are not finite.
- `PropBake.round` applies rounding to 4 decimal places; this precision must be maintained if downstream systems rely on it.
- The `geometry` method uses `doc.recipe as never` when calling generator methods; this implies the generator methods are robust to the specific type assertion.

## Configuration
No configuration.
