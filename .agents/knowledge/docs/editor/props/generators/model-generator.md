# ModelGenerator (`src/editor/props/generators/model-generator.ts`)

This class is responsible for generating the final game-ready mesh data (FBX, GLB, COLLADA) for project props based on source model files, handling scaling, simplification, and texture atlas integration.

## Look here to
- How to change the minimum triangle count for simplified models (MIN_TRIANGLES).
- Where to modify the placement logic (offset and scale) for models across variants.
- How to adjust the wind effect calculation for model variants using `extra`.
- Where to override the default texture atlas generation process.
- How to control the level of detail (LOD) simplification during geometry generation.

## Not here
- The definition of a prop category: defined in `../prop-types`.
- The specific structure of a loaded model source: defined in `../models/model-reader`.
- The implementation of mesh simplification: handled by `../models/mesh-simplifier`.
- The structure of the texture atlas layout: handled by `../models/model-atlas`.

## How it works
### Generating Model Parts
1. `ModelGenerator.models` maps recipe model references to `ModelSource` objects, falling back to `ModelGenerator.empty` if a source is missing.
2. `ModelAtlas.layout` determines the required texture atlas layout based on the collected models.
3. `ModelGenerator.texture` uses the layout to generate `TexturePixels` for the atlas.
4. `ModelGenerator.parts` iterates through models and their materials, using the atlas layout to define the `rect` for each `TexturePart`.

### Generating Model Geometry
1. `ModelGenerator.geometry` retrieves the specific `ModelSource` for the requested variant.
2. It calculates the placement (`offset`, `scale`) using `this.placements(models)[request.variant]`.
3. It determines the LOD scaling factor (`keep`) based on `recipe.reduction` and `request.lod`.
4. For each part, if `request.lod` is not 0, `MeshSimplifier.simplify` is called using a triangle count derived from `MIN_TRIANGLES` and `keep`.
5. The mesh positions, normals, and UVs are transformed by applying the calculated `offset` and `scale` before being added to the output `RawMesh`.
6. UVs are adjusted using `ModelAtlas.uv` if an atlas layout exists.

### Calculating Model Placement
1. `this.placements(models)` iterates over each `ModelSource`.
2. For each model, it finds the bounding box (min/max positions) across all its parts.
3. It calculates the `widest` dimension across all models.
4. The scale factor is set to `1 / widest` (or 1 if widest is 0).
5. The offset is calculated to center the model on X/Z and place its bottom at Y=0.

## Changing it
### Adjusting Model Scaling Uniformity
1. Modify the `widest` calculation within `this.placements` to use a different metric than max(X_span, Z_span).
2. If changing the scale logic, ensure the `scale` returned in the `Placement` interface is correctly applied in `geometry`.

### Changing LOD Simplification Thresholds
1. Modify the constant `MIN_TRIANGLES` to change the minimum triangle count for any material part.
2. Adjust the calculation `Math.max(MIN_TRIANGLES, Math.round(triangles * keep))` within `geometry` if the relationship between LOD and triangle count needs alteration.

### Modifying Wind/Tint Effects
1. Change the calculation inside `extra` to alter how `up` or `ao` are derived from the mesh height or position.
2. If the wind phase calculation needs to change, modify the seed derivation: `const seed = request.seed + request.variant * 31;`.

## Contracts & pitfalls
- The `geometry` method assumes that if `request.generatedAtlas` is false, the UVs should use the mesh's native UVs (`[mesh.uvs[i], mesh.uvs[i + 1]]`).
- The `rooting` method relies on the assumption that the widest point near the ground is accurately represented by the maximum horizontal distance at a height of `height * 0.08`.
- The `placements` method assumes that if `min[0]` is not finite, the model has no geometry, resulting in a default zero offset.
- The `extra` function's wind calculation relies on the engine using `up` (normalized height) for wind effects.

## Configuration
No configuration.
