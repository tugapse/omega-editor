# TreeGenerator (`src/editor/props/generators/tree-generator.ts`)

This file implements the `PropGenerator` logic specifically for tree assets, handling geometry generation, texture creation, and root placement based on tree recipes.

## Look here to
- How to change the tree geometry generation process for a specific LOD?
- Where is the logic to determine if a tree should be double-sided (leaf cards)?
- How to modify the wind, phase, and AO data applied to the generated tree meshes?
- Where is the tree's base radius determined from the recipe nodes?
- How to adjust the cutoff value for leaf cards?

## Not here
- The definition of `PropGenerator` or `TreeRecipe` itself (see `../prop-types`).
- The specific implementation of mesh baking or vertex format details (see `../bake/mesh-bake` or `../format/prop-vertices`).
- The texture noise generation logic (see `../textures/texture-noise`).

## How it works
### Geometry Generation Flow
1. `TreeGenerator.geometry` is called with a `TreeRecipe` and `GeometryRequest`.
2. `TreeGrower.grow` generates a `skeleton` using the recipe and a seed derived from `request.seed` and `request.variant`.
3. The appropriate level of detail (`detail`) is selected from `TREE_DETAIL` based on `request.lod`.
4. `TreeMeshBuilder.build` constructs the `mesh` and calculates associated `extra` data using the skeleton, leaf shape, and detail level.
5. The resulting `mesh` is stored in `EXTRAS` mapped to its `RawMesh` instance, and the mesh is returned.

### Extra Data Application Flow
1. `TreeGenerator.extra` retrieves the pre-calculated `extra` data from `EXTRAS` using the input `mesh`.
2. It returns an `ExtraFn` that accesses the vertex index (`i`) to return specific values for `tint`, `windLevel`, `windPhase`, and `ao` based on the stored `extra` array.

### Texture Generation Flow
1. `TreeGenerator.texture` calls `TreeTexture.draw` to generate `TexturePixels` using the provided `recipe` and `seed`.

### Rooting Calculation Flow
1. `TreeGenerator.rooting` checks the first node in `recipe.nodes` to determine the initial `trunk` radius if the node kind is 'trunk'.
2. It iterates over all provided `meshes`, examining vertices to find the maximum horizontal distance (`measured`) within a specific vertical range (`height * 0.12` to `height * 0.18`).
3. The function returns an object containing the final `trunk` radius (using `measured` or the recipe default) and a calculated `sink` value.

## Changing it
### Modifying Leaf Card Cutoff
1. Change the value of `LEAF_CUTOFF` at the top of the file.
2. If the change affects how `alphaCutoff` behaves, ensure `doubleSided` logic remains consistent.

### Changing Tree Growth Parameters
1. Modify the `TreeGrower.grow` call within `geometry` to alter how the `skeleton` is generated, potentially requiring changes in `TreeGrower` or `TreeRecipe` structure.
2. Adjust the `VARIANT_STEP` constant if the separation between variant seeds needs to change.

### Altering Mesh Building Logic
1. Modify the call to `TreeMeshBuilder.build` within `geometry` to change how the mesh is constructed, which might necessitate updates to `TREE_DETAIL` or the `leafShape` handling.

## Contracts & pitfalls
- The `EXTRAS` WeakMap relies on the `RawMesh` object identity being preserved between `geometry` and `extra` calls; ensure meshes are not recreated without retaining the original object reference.
- The `rooting` function assumes that the first node (`recipe.nodes[0]`) is the primary trunk definition if it exists.
- The vertex iteration in `rooting` assumes a specific vertex layout where Y-coordinate is at index `o + 1` and horizontal distance components are at `o` and `o + 2`.
- The `extra` function relies on the `extra` array being populated correctly by `TreeMeshBuilder.build` for the corresponding mesh.

## Configuration
No configuration.
