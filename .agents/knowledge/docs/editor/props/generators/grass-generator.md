# GrassGenerator (`src/editor/props/generators/grass-generator.ts`)

This file implements the `PropGenerator` for grass, responsible for generating the geometry, textures, and per-vertex data (like wind and ambient occlusion) for grass tufts based on provided recipes and Level of Detail (LOD).

## Look here to
- How to adjust the number of grass blades or segments based on LOD?
- Where is the logic for baking wind data per vertex for grass?
- How to change the visual representation of the grass parts (e.g., blade shape)?
- What parameters from `GrassRecipe` influence the final mesh geometry?
- How is the grass generator identified and categorized?

## Not here
- The core definition of grass tiles: handled by `omega-game-engine`'s `GrassTiles`.
- The specific texture drawing logic: handled by `GrassTexture.draw` ([../textures/grass-texture.md](../textures/grass-texture.md)).
- The definition of grass properties: defined in `GrassRecipe` ([../prop-types.md](../prop-types.md)).

## How it works
### Generating Raw Mesh Geometry
1. `GrassGenerator.geometry` is called, which delegates to `this.rawTuft`.
2. `this.rawTuft` calls `GrassGenerator.tuftAt` using the recipe and LOD to determine `blades` and `segments`.
3. `GrassTiles.tuft` is called with the calculated counts and recipe parameters to generate the base mesh (`m`).
4. The vertices, normals, and UVs from `m` are transformed (scaled by `half`, derived from `recipe.width`) and collected into the `RawMesh` structure.

### Generating Extra Vertex Data
1. `GrassGenerator.extra` is called, which calculates `perBlade` based on the LOD-adjusted segments.
2. A seed is derived from `request.seed` and `request.variant` using `VARIANT_STEP`.
3. The returned function uses the UV coordinate (`v`) to calculate `windLevel` (proportional to $v^2$) and uses `TextureNoise.hash` to determine `windPhase` per blade.

### Generating Texture
1. `GrassGenerator.texture` calls `GrassTexture.draw` using the recipe and seed to produce `TexturePixels`.

## Changing it
### Modifying LOD scaling for grass geometry
1. Update the `Math.pow(0.65, lod)` factor within `GrassGenerator.tuftAt` to change how quickly blade count decreases with LOD.
2. Update the `Math.max(2, Math.round(recipe.segments) - lod)` logic in `GrassGenerator.tuftAt` if segment reduction needs to be adjusted.

### Changing grass mesh scaling
1. Modify the calculation of `half` inside `this.rawTuft` to alter the maximum spread of the tuft relative to `recipe.width`.

## Contracts & pitfalls
- The `extra` function relies on `GrassTiles.tuft` producing a specific vertex structure where the UV coordinate `v` corresponds to the height dimension used for wind calculations.
- The `windLevel` calculation uses $v^2$, meaning wind effect is zero at the base ($v=0$) and maximal at the top ($v=1$).
- The `tuftAt` calculation uses `Math.max(1, ...)` and `Math.max(2, ...)` to prevent negative or zero values for blades/segments at high LODs.

## Configuration
No configuration.
