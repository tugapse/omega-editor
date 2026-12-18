# Tree Generator Tests (`editor/props/generators/tree/tree.spec.ts`)

This file contains unit and integration tests verifying the behavior of the tree generation pipeline, including recipe creation, curve calculations, growth simulation, mesh baking, and round-tripping of tree documents.

## Look here to
- verify the default structure of a newly created tree document using `treeDoc()`
- test the deterministic nature of `TreeCurves.at()` and `TreeRandom.seeded()`
- confirm that `TreeGrower.grow()` correctly simulates branching hierarchy across multiple levels
- check the output geometry produced by `PropBake.geometry(doc)` for wind and AO data
- ensure leaf cards are correctly cut and drawn on both sides when using `leafShape: 'cards'`
- validate that `PropDocumentFile.read()` and `PropDocumentFile.write()` correctly round-trip tree recipes
- test the geometry output for all defined presets in `TREE_PRESETS`

## Not here
- The definition of the default tree recipe structure: see `../../prop-types` for `DEFAULT_TREE_RECIPE`.
- The implementation details of geometry baking: see `../../bake/prop-bake` for `PropBake`.
- The definition of tree presets: see `./tree-presets` for `TREE_PRESETS`.
- The texture drawing logic: see `../../textures/tree-texture` for `TreeTexture`.

## How it works
### Default Tree Document Creation
1. Call `treeDoc()` (which defaults to `DEFAULT_TREE_RECIPE`).
2. This function merges `PropDefaults.create('tree')` with the recipe and sets fixed variants/LOD settings.

### Tree Growth Simulation
1. Call `TreeGrower.grow(DEFAULT_TREE_RECIPE, 3)` to simulate growth for 3 levels.
2. The resulting structure (`s`) is inspected to confirm level progression and leaf count.
3. A bare tree simulation is run by providing a minimal recipe to test growth without branches.

### Geometry Baking and Mesh Validation
1. Create a document using `treeDoc()`.
2. Pass the document to `PropBake.geometry(doc)` to generate geometry (`g`).
3. Assertions check the number of meshes, footprint height, and statistical distribution of triangles across levels.
4. Iterate over mesh vertices to verify that wind and AO values are present and within expected ranges.

### Leaf Card Baking
1. Create a recipe with `leafShape: 'cards'`.
2. Use `PropBake.binInput(treeDoc(recipe), PropBake.geometry(treeDoc(recipe)))` to generate input data.
3. Assertions confirm `doubleSided` and `alphaCutoff` settings.
4. Call `TreeTexture.draw(recipe, 1, 32)` to generate the texture and verify pixel data integrity (alpha values).

### Recipe Round-Tripping
1. Create a document using a preset recipe.
2. Write the document using `PropDocumentFile.write(doc)` and immediately read it back using `PropDocumentFile.read()`.
3. Assert the read document equals the original.
4. Test parsing from a raw object using `PropDocumentFile.from()` and verify specific node properties are correctly parsed.

### Tree Clump Mesh Validation
1. Initialize a `TreeSkeleton` object.
2. Call `TreeMeshBuilder.build(skeleton, 'clumps', ...)` with different `coarseClumps` settings.
3. Iterate over the resulting mesh indices, calculating the normal vector and UV area for each triangle.
4. Assert that normals point outwards and that the UV area is greater than a threshold.

## Changing it
### Modifying Default Tree Parameters
1. Modify the `treeDoc` function to change the default `variants` count or the `lod` structure.
2. Update the test case `it('is the default for new trees')` to reflect the new expected structure.

### Adjusting Growth Simulation Parameters
1. Change the number of levels passed to `TreeGrower.grow()` in the test case.
2. Adjust the expected leaf count assertions in the `it('grows each function on the branches of the one before')` test.

### Altering Baked Geometry Properties
1. Modify the logic within the `it('bakes a tree about 1 high, lighter at every level, with wind and AO')` test to check for different expected wind/AO ranges.
2. If changing how wind/AO is calculated, the implementation in `PropBake` must also be reviewed.

## Contracts & pitfalls
- The `TreeGrower.grow` function relies on the structure of `DEFAULT_TREE_RECIPE` to determine branching limits; changing this structure requires updating the test expectations.
- The `TreeMeshBuilder.build` function assumes specific values for `trunkSides` (6) and `branchSides` (4) when validating clump geometry; these values are hardcoded in the test setup.
- The `PropBake.binInput` test assumes a specific `alphaCutoff` of 0 for the default tree, which is tested separately.
- The `TreeCurves.at()` function's behavior is deterministic based on input coordinates and the provided seed/value; changing its internal logic invalidates the test assertions.

## Configuration
No configuration.
