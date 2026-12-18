# TerrainMaskOverlay (`src/editor/terrain/tools/terrain-mask-overlay.ts`)

This file is responsible for drawing a generator mask overlay onto the viewport by rendering a series of opaque dots sampled from the mask across the terrain chunks visible in the viewport.

## Look here to
- How to adjust the density of the dots drawn by `TerrainMaskOverlay.draw`?
- Where is the maximum number of dots (`MAX_DOTS`) controlled?
- How to modify the visibility criteria for chunks in `TerrainMaskOverlay.draw`?
- What parameters affect the dot size when drawing the mask?

## Not here
- The definition of the mask itself: found in [editor/terrain/relief/relief-mask.md](/editor/terrain/relief/relief-mask.md).
- The definition of the terrain behavior: found in `omega-game-engine`.
- The definition of the overlay projection logic: found in [editor/terrain/tools/terrain-overlay.md](/editor/terrain/tools/terrain-overlay.md).

## How it works
### Drawing the mask dots
1. `TerrainMaskOverlay.draw` is called with context, overlay, terrain, mask, and pixel scale.
2. It filters terrain chunks (`grid.all()`) to include only those where `mask.inverted` is true OR the chunk is present in `mask.chunks`.
3. It calculates `stride` based on `MAX_DOTS` and the number of selected chunks to ensure the dot count limit is respected.
4. It iterates over each selected chunk (`c`).
5. Nested loops iterate over the mask vertices (`i` and `j`) using the calculated `stride`.
6. For each vertex, it checks if the mask value (`v`) is below 0.03; if so, it skips drawing.
7. The 3D world position (`p`) is calculated for the vertex, transformed by the terrain's model matrix (`m`), and projected to 2D screen coordinates (`q`) using `overlay.project(p)`.
8. If projection succeeds, a filled rectangle is drawn to the 2D context, with opacity derived from the mask value `v`.

## Changing it
### Adjusting dot density
1. Modify the `MAX_DOTS` constant to change the maximum number of dots rendered.
2. If changing `MAX_DOTS`, review the calculation of `stride` within `TerrainMaskOverlay.draw` to ensure the intended density is achieved across the chunks.

## Contracts & pitfalls
- The opacity calculation `(0.15 + v * 0.75).toFixed(2)` is hardcoded; changing the range of opacity requires modifying this line.
- The check `if (v < 0.03) continue;` acts as a hard threshold for rendering dots; changing this threshold affects visibility.
- The calculation of `stride` relies on `mask.side` and `MAX_DOTS`; altering these inputs without adjusting the stride logic may lead to exceeding `MAX_DOTS`.

## Configuration
No configuration.
