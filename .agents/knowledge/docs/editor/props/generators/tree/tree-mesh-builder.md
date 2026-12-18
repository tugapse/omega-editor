# TreeMeshBuilder (`src/editor/props/generators/tree/tree-mesh-builder.ts`)

This file is responsible for constructing the geometric meshes (bark tubes and leaf clumps/cards) that represent a tree skeleton based on a specified level of detail.

## Look here to
- How to adjust the level of detail for tree generation (e.g., changing `pointStep` or `minRadius`).
- Change the geometric representation of leaves from clumps to cards, or vice versa.
- Modify how the tree's wind and ambient occlusion data is calculated for the mesh vertices.
- Determine which branches are included in the mesh based on their radius relative to the detail level.

## Not here
- The definition or structure of the tree skeleton itself (see `TreeBranch`, `TreeLeaf`, `TreeSkeleton` in `./tree-grower`).
- The specific shape definitions for leaf clumps (ICO, OCTA) are defined locally but are used by `TreeMeshBuilder.clump`.
- The raw mesh data structure (`RawMesh`) is imported from `../../bake/mesh-bake`.

## How it works
### Building a Tree Mesh
1. The `TreeMeshBuilder.build` method initializes an empty `RawMesh` and an array for extra vertex data.
2. It first calls `TreeMeshBuilder.crown` on the skeleton's leaves to determine the center and radius of the crown, which is used for leaf shading.
3. It iterates over `skeleton.branches`:
    a. It skips branches if their level is greater than 0 and their radius is less than `detail.minRadius`.
    b. It determines the appropriate number of sides for the tube based on the branch's level (trunk, branch, or default).
    c. It calls `TreeMeshBuilder.tube` to generate the bark mesh for the branch.
4. It iterates over `skeleton.leaves`:
    a. It skips leaves if their rank is greater than or equal to `detail.leafKeep`.
    b. Based on `shape` ('cards' or otherwise), it calls either `TreeMeshBuilder.card` or `TreeMeshBuilder.clump`.
5. Finally, it returns the populated `TreeMesh` containing the `RawMesh` and the `extra` data as a `Float32Array`.

### Generating a Branch Tube
1. `TreeMeshBuilder.tube` first calculates the indices (`idx`) of points to keep along the branch based on `detail.pointStep`.
2. It iterates through these kept points, calculating the tangent (`t`) and normal (`u`) vectors for the tube cross-section, ensuring parallel transport to prevent twisting.
3. For each point, it loops through the specified number of sides (`s`):
    a. It calculates the position (`p`) on the tube surface, potentially modifying the radius if the branch has flare.
    b. It pushes the position, normal, and UV coordinates to the mesh data.
    c. It calculates and pushes wind, phase, and ambient occlusion (`ao`) data to the `extra` array.
4. It then generates triangle indices connecting the vertices of adjacent cross-sections.

## Changing it
### Adjusting Branch Detail Level
1. Modify the `TREE_DETAIL` array to introduce new levels of detail or alter existing ones.
2. Adjust `detail.pointStep` in the chosen `TreeDetail` object to change the sampling frequency along branches.
3. Modify `detail.minRadius` to change the minimum branch size included in the mesh.

### Changing Leaf Representation
1. Modify the `shape` parameter passed to `TreeMeshBuilder.build` to switch between 'cards' and the default (clump).
2. If switching to 'cards', ensure the necessary leaf data (`leaf.along`, `leaf.turn`) is available on the `TreeLeaf` object.
3. If switching to 'clumps', ensure the `coarseClumps` flag is correctly interpreted by `TreeMeshBuilder.clump`.

## Contracts & pitfalls
- The bark UV coordinates are fixed to the left half of the atlas (`BARK_U0` to `BARK_U1`).
- The leaf UV coordinates are fixed to the right half of the atlas (`LEAF_U0` to `LEAF_U1`).
- The `tube` function relies on `b.points` having sufficient points to generate at least two kept indices; otherwise, it returns early.
- The `leafAo` calculation assumes the crown has a defined radius; if `leaves.length` is zero in `crown`, a default radius of 0.4 is used.
- The `card` generation uses a fixed vertical offset (`y - 0.3`) relative to the leaf's orientation.

## Configuration
No configuration.
