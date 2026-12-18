# ModelReader (`src/editor/props/models/model-reader.ts`)

This file is responsible for transforming raw, parsed model data (from FBX or COLLADA) into structured arrays of meshes and materials suitable for the baking process.

## Look here to
- How to calculate the world matrices for all nodes in a model hierarchy.
- How to convert parsed model data into `RawMesh` parts grouped by material.
- Where to find the default material properties for meshes lacking explicit material definitions.
- How to generate the final list of `ModelSourceMaterial` objects from parsed data and decoded images.

## Not here
- The actual parsing or image decoding of model files (handled in `prop-creator/model-loader`).
- The definition of `ModelData` structure (from `omega-game-engine`).
- The definition of `RawMesh` structure (from `../bake/mesh-bake`).

## How it works
### Calculating World Matrices
1. `ModelReader.worldMatrices(data)` iterates over all nodes in `data.nodes`.
2. For each node `i`, it recursively calls `at(i, depth)` to determine its world matrix.
3. If a parent exists (`parent >= 0 && parent < data.nodes.length`), the world matrix is calculated by multiplying the parent's world matrix (`at(parent, depth + 1)`) by the node's local matrix (`local[i]`).
4. If the parent is invalid (e.g., loop or out of bounds), the node's local matrix is used as the world matrix.

### Generating Mesh Parts
1. `ModelReader.parts(data)` first calculates all world matrices using `ModelReader.worldMatrices(data)`.
2. It iterates through `data.nodes`, checking if the node has a mesh (`node.mesh !== undefined`).
3. For each valid node, it determines the material index (`material`), defaulting to `noMaterial` if none is specified.
4. It calculates the node's world matrix (`m`) scaled by `data.unitScale`.
5. It transforms the mesh vertices and normals from the mesh's local space into world space using `m`.
6. It aggregates the transformed positions, normals, and UVs into a `RawMesh` structure, grouped by material index in `byMaterial`.
7. It processes indices, flipping triangle winding order if the matrix determinant is negative (a mirrored node).
8. Finally, it converts the map entries into an array of `{ material, mesh }` pairs, sorted by material index.

### Generating Materials
1. `ModelReader.materials(data, images, count)` iterates from `i = 0` up to `count` (the total number of materials used by parts).
2. If `data.materials[i]` is null, it pushes the `NO_MATERIAL` definition.
3. Otherwise, it constructs a `ModelSourceMaterial`, using the material's name if present, its color, and retrieving the decoded image from the provided `images` map using index `i`.

## Changing it
### Adjusting Mesh Transformation Logic
1. Modify the vertex transformation logic inside `ModelReader.parts` to change how positions or normals are calculated.
2. Ensure the scaling factor (`data.unitScale`) is correctly applied in the matrix multiplication step.
3. If changing how normals are derived, verify the use of `mat3.normalFromMat4` and the fallback to `mat3.create()`.

### Modifying Material Fallback Behavior
1. Change the default color used for meshes without a material by modifying the `NO_MATERIAL` constant.
2. If you need to change how the material count is reported, adjust the logic in `ModelReader.parts` where `materialCount` is calculated.

## Contracts & pitfalls
- The `parts` method assumes that `data.nodes` and `data.meshes` are correctly indexed and correspond to the model structure.
- The index used for materials in `parts` (derived from `node.material`) must correspond exactly to the indices used in `data.materials` when calling `materials`.
- Triangle winding order is flipped if the transformation matrix determinant is negative; this is a hardcoded behavior for handling mirrored geometry.
- The `worldMatrices` function handles hierarchy loops by stopping recursion, which might result in incomplete matrices for nodes within the loop.

## Configuration
No configuration.
