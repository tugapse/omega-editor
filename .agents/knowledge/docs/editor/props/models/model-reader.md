# ModelReader (`src/editor/props/models/model-reader.ts`)

This file contains the `ModelReader` class responsible for transforming raw, parsed model data (like FBX or GLB) into simplified, bake-ready arrays of meshes and materials.

## Look here to
- How to convert parsed `ModelData` into `ModelSource` parts for baking.
- Determine the final count of materials used by a model during the bake process.
- Get the list of `ModelSourceMaterial` objects, including decoded albedos, from `ModelData`.
- Understand how node transformations are calculated into world matrices for mesh placement.

## Not here
- The actual parsing or image decoding of model files (handled by `prop-creator/model-loader`).
- The definition of `RawMesh` structure (defined in `../bake/mesh-bake`).
- The structure of the input `ModelData` (from `omega-game-engine`).

## How it works
### Calculating World Matrices
1. `ModelReader.worldMatrices(data)` iterates over all nodes in `data.nodes`.
2. For each node, it recursively calculates its world matrix (`at(i, depth)`), multiplying the node's local transformation matrix by its parent's world matrix, stopping if a parent is invalid or depth exceeds node count.
3. The resulting array of world matrices is returned.

### Generating Model Parts
1. `ModelReader.parts(data)` first calls `ModelReader.worldMatrices(data)` to get all node transformations.
2. It iterates through `data.nodes`, checking if the node has a mesh.
3. For each mesh, it determines the material index (using `noMaterial` as a fallback if `node.material` is missing).
4. It transforms the mesh vertices and normals using the node's world matrix (`m`) and normal matrix (`nm`).
5. It accumulates positions, normals, and UVs into a `Map` keyed by material index (`byMaterial`).
6. Triangle winding is adjusted based on the determinant of the transformation matrix (`flip`).
7. Finally, the map is converted to an array of `parts`, and the total material count is returned.

### Generating Model Materials
1. `ModelReader.materials(data, images, count)` iterates from `i = 0` up to the provided `count`.
2. For each index `i`, it checks `data.materials[i]`.
3. If a material exists, it creates a `ModelSourceMaterial`, including the name and checking the `images` map for a decoded albedo (`TexturePixels`).
4. If no material exists, it defaults to `NO_MATERIAL`.

## Changing it
### Adjusting Mesh Transformation Logic
1. Modify the vertex transformation within `ModelReader.parts` to change how positions or normals are calculated from `mesh.vertices` and `mesh.normals`.
2. Ensure the logic for determining the material index (`node.material !== undefined && node.material < noMaterial ? node.material : noMaterial`) correctly handles new material indexing schemes.
3. If changing the winding rule, verify the logic involving `mat4.determinant(m) < 0` in `ModelReader.parts`.

### Changing Material Fallback Behavior
1. Modify the `NO_MATERIAL` constant definition in `ModelReader` to change the default color for meshes lacking a material.
2. Update the logic in `ModelReader.materials` to handle missing materials differently than simply pushing `NO_MATERIAL`.

## Contracts & pitfalls
- The `parts` function assumes that the input `ModelData` structure is consistent with the expected node/mesh/material relationships.
- The `worldMatrices` function handles broken hierarchies by stopping recursion, but this might result in incorrect placement if the hierarchy is corrupted.
- `ModelReader.parts` relies on the assumption that `mesh.indices` are correctly ordered for triangle definition, and the winding adjustment logic is sensitive to negative scale factors.
- The `materials` function relies on the external `images` map containing entries for all material indices up to `count - 1` if albedos are expected.

## Configuration
No configuration.
