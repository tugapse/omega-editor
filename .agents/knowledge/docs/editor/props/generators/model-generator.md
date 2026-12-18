# ModelGenerator (`src/editor/props/generators/model-generator.ts`)

This file is responsible for generating geometric and textural data for project models (FBX, COLLADA) based on a recipe, handling placement, scaling, LOD simplification, and texture atlas generation.

## Look here to
- How to adjust the minimum triangle count for simplified model parts (`MIN_TRIANGLES`).
- Where to modify the placement logic (offset and scale) for models based on their bounding box.
- How to implement custom per-instance visual effects like wind or tinting via `extra`.
- How to change the texture atlas generation process for model parts.
- Where to find the logic for calculating the trunk and sink points from baked meshes.

## Not here
- The definition of a model part's material ID or its texture coordinates: handled by `TextureParts` and `ModelAtlas`.
- The raw mesh data structure: defined in `../format/prop-vertices`.
- The specific logic for mesh simplification: handled by `MeshSimplifier`.

## How it works
### Generating Model Geometry
1. `geometry` is called with a `ModelRecipe` and `GeometryRequest`.
2. It retrieves the specific `model` variant using `ModelGenerator.models(recipe, request.sources)`.
3. It determines the placement (`offset`, `scale`) using `this.placements(models)[request.variant]`.
4. It calculates the LOD scaling factor (`keep`) based on `recipe.reduction` and `request.lod`.
5. It iterates over `model.parts`, simplifying the mesh if `request.lod > 0` using `MeshSimplifier.simplify`.
6. It looks up the texture atlas cell using `ModelAtlas.cellKey(request.variant, part.material)`.
7. It transforms the mesh positions by applying the calculated `offset` and `scale`.
8. It transforms the UVs using `ModelAtlas.uv` if an atlas is available, otherwise uses the original UVs.
9. It accumulates positions, normals, UVs, and indices into the `RawMesh` output.

### Generating Model Textures
1. `texture` is called, which first calls `ModelGenerator.models(recipe, sources)` to get all model sources.
2. It generates the layout using `ModelAtlas.layout(models)`.
3. It generates the final pixel data using `ModelAtlas.pixels(layout, models)`, falling back to `this.blank()` if no layout exists.

### Generating Model Parts (Texture Mapping)
1. `parts` is called, retrieving all `models` via `ModelGenerator.models(recipe, sources)`.
2. It generates the atlas layout using `ModelAtlas.layout(models)`.
3. It iterates through each model and its materials, checking the layout for a cell key.
4. For each valid cell, it creates a `TexturePart` defining the rectangle within the atlas.

### Calculating Model Placement
1. `placements` iterates over all `models` to find the bounding box (min/max) for each.
2. It tracks the overall `widest` dimension across all models.
3. It calculates the necessary `scale` factor (1 / widest) to normalize the largest model to a width of 1.
4. It calculates the `offset` to center the model on the ground plane (Y=0) and center it on X/Z.

### Calculating Rooting Points
1. `rooting` iterates over all provided `BakedMesh` objects.
2. It finds the `trunk` by checking the maximum horizontal distance (hypot) of vertices near the ground level (Y <= height * 0.08).
3. It sets the `sink` as a fixed fraction of the total height (`height * 0.03`).

## Changing it
### Adjusting LOD Simplification Threshold
1. Modify the constant `MIN_TRIANGLES` in `src/editor/props/generators/model-generator.ts`.
2. If the change affects how simplification is triggered, ensure `MeshSimplifier` logic in `../models/mesh-simplifier.ts` is compatible with the new minimum.

### Changing Model Placement Normalization
1. Modify the `placements` method in `src/editor/props/generators/model-generator.ts`.
2. Adjust the bounding box calculation logic if the definition of "widest" needs to change (e.g., focusing only on X or Z).
3. If the scaling factor needs to be applied differently, update the return value of `placements`.

### Modifying Instance Visual Effects (Wind/Tint)
1. Update the logic inside the `extra` method in `src/editor/props/generators/model-generator.ts`.
2. If the wind calculation depends on external state, ensure the `request.seed` and `request.variant` are correctly passed to `TextureNoise.hash`.

## Contracts & pitfalls
- The `geometry` method assumes that if `request.generatedAtlas` is true, the `ModelAtlas.layout(models)` call will succeed in producing a valid layout for UV mapping.
- The `placements` method assumes that if a model has no finite bounding box (i.e., it's empty), it returns a default zero offset.
- The `rooting` method relies on the input `BakedMesh` having vertices structured such that `m.vertices[o + 1]` corresponds to the Y-coordinate.
- The `extra` function relies on `this.topOf(mesh)` returning a value greater than 0 to prevent division by zero when calculating `up`.

## Configuration
No configuration.
