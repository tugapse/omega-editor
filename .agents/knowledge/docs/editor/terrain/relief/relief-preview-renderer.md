# ReliefPreviewRenderer (`src/editor/terrain/relief/relief-preview-renderer.ts`)

This file provides static methods to generate visual previews of terrain relief, allowing visualization of heightmaps, biome distributions, and blended terrain features.

## Look here to
- How to generate a preview image showing terrain relief tinted by biomes?
- Where is the function to generate a simple heightmap preview without biome tinting?
- How do I visualize the distribution of biomes across a height range in a bar chart?
- What parameters control the resolution or blending when generating a relief preview?
- How is the terrain shaded based on slope when generating a preview?

## Not here
- The definition of `ReliefSettings` or `ReliefArea` is external to this file.
- Biome color definitions are located in `./biome-editor`.
- The core terrain generation logic is handled by `TerrainRelief.field` (from `omega-game-engine`).

## How it works
### Generating a full relief preview (`relief`)
1. `TerrainRelief.field` is called using provided `settings` and `area` to create a terrain field `f`.
2. A height function `height` is determined: if `blend` is provided, it calculates a weighted blend between the ground's current height (`blend.current`) and the generated relief height (`f.height`); otherwise, it uses `f.height`.
3. `Heightmaps.sample` samples the determined `height` function over the `area` at the specified `size` to create a height map `field`.
4. A biome tint function `tint` is constructed if `biomes` are present, mapping pixel coordinates to color based on biome weights derived from `f.biomes!`.
5. `ReliefPreviewRenderer.shade` is called with the height map, area, size, tint, and `flat` flag to produce the final `ReliefPreview`.

### Generating a height-only preview (`heights`)
1. `Heightmaps.sample` samples the provided `height` function over the `area` at the specified `size`.
2. `ReliefPreviewRenderer.shade` is called with the sampled height map, area, size, `null` tint, and `false` flat flag.

### Generating a biome bar visualization (`biomeBar`)
1. An array of colors is derived from the input `biomes` configuration.
2. A loop iterates from $i=0$ to `width-1`.
3. Inside the loop, `Biomes.weightsFromBase` calculates biome weights for a specific normalized height point.
4. The weights are used to linearly interpolate the color across all biomes to form a single color for that sample point.
5. The resulting RGBA color is written to the output array `out`.

### Shading the height map (`shade`)
1. The height map `field` is analyzed to determine the height range (`min`, `max`) and cell size.
2. The code iterates over every pixel $(i, j)$ in the output `size` $\times$ `size` grid.
3. The normalized height $t$ is calculated for the current pixel.
4. The slope is approximated using neighboring heights ($\text{dx}$ and $\text{dz}$).
5. The shading factor is calculated: if `flat` is true and `tint` is present, the shade is 1; otherwise, it is clamped based on the slope calculation.
6. The final color is determined: either using the provided `tint` function or by interpolating between predefined colors based on the normalized height $t$.
7. The final RGBA value is set by multiplying the color components by the calculated `shade`.

## Changing it
### Changing the blending logic in `relief`
1. Modify the calculation of the `height` function within `ReliefPreviewRenderer.relief`.
2. Adjust the conditional logic: `if (now === undefined || w >= 1) return f.height(x, z);` to change when the generated relief height is used versus the ground's current height.
3. If the blending formula needs modification, update the line: `return w <= 0 ? now : now + (f.height(x, z) - now) * w;`.

### Modifying the default color gradient in `shade`
1. Locate the color interpolation logic inside `ReliefPreviewRenderer.shade`.
2. Change the predefined color arrays (e.g., `[62, 104, 48]`) used in the `ReliefPreviewRenderer.mix` calls to alter the height-based color ramp.

## Contracts & pitfalls
- The `relief` function assumes that if `blend` is provided, the `blend.weight` function returns a value between 0 and 1, and `blend.current` returns a number or `undefined`.
- The `shade` method relies on the height map having a range greater than $10^{-3}$ to avoid division by zero when calculating the normalized height $t$.
- The slope calculation in `shade` uses a central difference approximation, which is sensitive to the `cell` size derived from `area` and `size`.
- The `biomeBar` function assumes `Biomes.weightsFromBase` correctly populates the `Float32Array` `w` based on the input `biomes` configuration.

## Configuration
No configuration.
