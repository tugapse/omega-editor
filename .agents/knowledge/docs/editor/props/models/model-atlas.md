# ModelAtlas (`src/editor/props/models/model-atlas.ts`)

This file manages the packing of multiple model materials into a single texture atlas, providing utilities for layout calculation, UV transformation, and pixel generation.

## Look here to
- determine the required dimensions for the `AtlasLayout` when packing multiple model materials.
- find the correct UV coordinates within the atlas for a specific material cell.
- check if a model's UVs require clamping during atlas generation.
- generate the final `TexturePixels` data for a complete atlas based on a calculated layout.

## Not here
- The definition of a model source or its parts: defined in `editor/props/models/model-reader.md` (via `ModelSource`).
- Texture noise generation: provided by `../textures/texture-noise`.
- Pixel resizing logic: handled by `../textures/pixel-resizer`.

## How it works
### Single Material Atlas Flow
1. `ModelAtlas.layout` is called with `models`.
2. If only one model has one material, the layout is created with `single: true`.
3. The resulting `AtlasLayout` is used directly to retrieve the original image via `ModelAtlas.pixels`.

### Multi-Material Atlas Flow
1. `ModelAtlas.layout` iterates through all models, collecting all unique material keys (`model:material`) and their associated `TexturePixels` images into the `used` array.
2. If `used` is not empty, it calculates grid dimensions (`cols`, `rows`) based on the number of materials and the largest required image size, constrained by `CELL_MAX` and `ATLAS_MAX`.
3. A `Map` of `AtlasCell` coordinates is populated for every material key.
4. `ModelAtlas.pixels` iterates over the `cells` map.
5. For each cell, it retrieves the corresponding `TexturePixels` from the model data.
6. If the image exists, `PixelResizer.fit` scales the image to the cell size; otherwise, the material's base color is used.
7. The resulting pixel data is written sequentially into the final `Uint8ClampedArray`.

## Changing it
### Adjusting Atlas Size Limits
1. Modify the constants `ATLAS_MAX` or `CELL_MAX` in `src/editor/props/models/model-atlas.ts`.
2. If changing these affects packing logic, review `ModelAtlas.layout` to ensure constraints are correctly applied.

### Changing UV Clamping Behavior
1. Modify the threshold values (e.g., `-0.001` or `1.001`) within `ModelAtlas.clampsUvs`.
2. If the clamping logic needs to change how it interacts with `PAD`, update `ModelAtlas.uv`.

## Contracts & pitfalls
- `ModelAtlas.layout` assumes that if `used.length` is zero, a default minimal layout is acceptable.
- `ModelAtlas.uv` assumes that if `layout.single` is true, the input UVs are already normalized 0..1 and should not be transformed.
- `ModelAtlas.pixels` relies on the order of `models` passed to it matching the order used to generate the `AtlasLayout` cells.
- The `PAD` constant dictates the minimum spacing between cells; changing it requires verifying UV calculations in `ModelAtlas.uv`.

## Configuration
No configuration.
