# Model Specification Tests (`editor/props/models/models.spec.ts`)

This file contains integration and unit tests verifying the behavior of model generation, reading, atlas packing, and mesh simplification logic for procedural props.

## Look here to
- verify how `ModelReader.parts` transforms `ModelData` into usable mesh parts.
- test the UV mapping and packing logic within `ModelAtlas` when combining multiple models.
- check the constraints and output quality of `MeshSimplifier` when reducing triangle counts.
- confirm how `PropBake.geometry` processes model recipes defined in `PropDocumentFile`.
- see the specific implementation of `quadMesh` and `grid` for base geometry creation.

## Not here
- The definition of `ModelData` structure: see `omega-game-engine`.
- The implementation details of `ModelGenerator`: see `../generators/model-generator`.
- The specific logic for texture generation: see `../textures/texture-noise`.

## How it works
### Reading Model Data
1. `modelData` constructs a base `ModelData` structure, initializing nodes, setting default materials, and including a single `quadMesh`.
2. `ModelReader.parts(data)` processes this data, mapping nodes to parts and determining the required `materialCount`.
3. Tests verify that scaling and translation applied to nodes correctly affect the resulting mesh positions.

### Model Atlas Generation
1. Multiple `ModelSource` objects (representing models with associated textures) are passed to `ModelAtlas.layout`.
2. `ModelAtlas.layout` determines if a single texture is sufficient (`layout.single`) or if multiple cells are needed (`layout.cells`).
3. `ModelAtlas.pixels` generates the final combined texture atlas by packing individual model textures into the calculated cells.

### Mesh Simplification
1. `MeshSimplifier.simplify(m, budget)` takes a `RawMesh` and a triangle budget.
2. The function reduces the mesh geometry (positions, indices) while attempting to maintain the original shape, ensuring the final triangle count is within the budget.

### Model Baking and Generation
1. A `ModelRecipe` is created, defining which models are used and baking parameters (e.g., `reduction`).
2. `PropBake.geometry(doc, ...)` uses the recipe and provided model sources to generate baked geometry, calculating variants and LODs.
3. `PropDocumentFile.from()` parses configuration inputs to derive the final `recipe` used by generators.

## Changing it
### Adjusting Mesh Simplification Budget
1. Modify the triangle budget passed to `MeshSimplifier.simplify` within the test case.
2. If changing the logic, ensure the test asserts the new expected triangle count constraint.

### Modifying Default Model Structure
1. Change the implementation of `modelData` to alter default values for nodes, materials, or unit scale.
2. Update any dependent tests that rely on the default structure's output.

### Changing Atlas Packing Behavior
1. Modify the logic within `ModelAtlas.layout` or `ModelAtlas.uv` to change how UV coordinates are calculated or how cells are assigned.
2. Update tests to reflect the new packing or UV clamping behavior.

## Contracts & pitfalls
- `ModelReader.parts` assumes node indices and material indices are valid within the provided `ModelData`.
- `ModelAtlas.clampsUvs` behavior is sensitive to whether the input model has multiple textures; the test shows it only clamps if multiple textures are present.
- `PropBake.geometry` relies on `PropDocumentFile` correctly parsing the input recipe, especially when category-specific generators are used.
- The `grid` function generates a mesh where the Y-coordinate is derived from `Math.sin(x) * 0.01`, which is a specific, non-flat height profile.

## Configuration
No configuration.
