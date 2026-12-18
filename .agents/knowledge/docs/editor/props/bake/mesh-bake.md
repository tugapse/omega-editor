# MeshBake (`src/editor/props/bake/mesh-bake.ts`)

This file contains utilities for converting raw geometric data into a baked vertex format suitable for props, including texture coordinate unwrapping and calculating mesh bounds.

## Look here to
- How to convert raw mesh data (positions, normals, UVs, indices) into the final baked vertex format.
- How to apply per-vertex extra data (tint, wind, AO) during the baking process.
- How to perform box-projection unwrapping on geometry to generate UV coordinates.
- Where to find the function to calculate the overall height and radius of a collection of baked meshes.

## Not here
- The definition of the baked vertex structure itself; this is in [../format/prop-vertices.md](/src/editor/props/bake/format/prop-vertices.md).
- The specific implementation of how `ExtraFn` calculates vertex properties; this logic must be provided externally.

## How it works
### Baking a Mesh
1. The `MeshBake.bake` method takes `RawMesh` and an optional `ExtraFn`.
2. It iterates over the vertex count derived from `raw.positions.length / 3`.
3. For each vertex, it extracts position (`p`), normal (`n`), and UVs (`uv`) from the raw arrays.
4. If `extra` is provided, it calls `extra(p, n, uv, i)` to get `VertexExtra`; otherwise, it uses `NO_EXTRA`.
5. It populates the output `Float32Array` (`out`) by setting position, normal, UV, and the four extra values based on `VERTEX_LAYOUT` and `EXTRA` constants.
6. It returns a `BakedMesh` containing the interleaved `vertices` and the `indices` cast to `Uint32Array`.

### Box Unwrapping Geometry
1. The `MeshBake.boxUnwrap` method iterates over the input triangle indices (`raw.indices`).
2. For each triangle, it calculates the face normal (`fn`) using cross products of edge vectors.
3. It determines the primary axis (`axis`) based on the largest component of the normalized face normal.
4. It calculates the tile index (`k`) using the provided `tile` function and the total `tiles` count.
5. It uses a `Map` (`made`) keyed by `i:axis:k` to ensure vertices are only added once for a specific projection plane/tile.
6. If a vertex is new for that key, its position is added to `out.positions`, and UVs are calculated based on the axis and tile index, using `MeshBake.clamp01`.
7. The index of the newly created vertex (`j`) is pushed into `out.indices`.

### Calculating Bounds
1. The `MeshBake.bounds` method initializes `height` and `radius` to zero.
2. It iterates through every `BakedMesh` provided.
3. For each mesh, it iterates over every vertex block (`o += VERTEX_FLOATS`).
4. It updates `height` by taking the maximum of the current height and the vertex's Y component (`m.vertices[o + 1]`).
5. It updates `radius` by taking the maximum of the current radius and the hypotenuse distance between the vertex's X and Z components (`Math.hypot(m.vertices[o], m.vertices[o + 2])`).

## Changing it
### Modifying Vertex Data Interleaving
1. Locate `MeshBake.bake`.
2. Change the indexing logic within the loop where `out.set(...)` or direct assignment occurs to alter which raw data maps to which baked field.
3. Ensure that if `VERTEX_LAYOUT` or `EXTRA` definitions change, the corresponding offsets in this file are updated to match the format definition in [../format/prop-vertices.md](/src/editor/props/bake/format/prop-vertices.md).

### Changing Box Unwrapping Logic
1. Locate `MeshBake.boxUnwrap`.
2. Modify the calculation of the face normal (`fn`) or the axis selection (`axis`) if a different projection method is required.
3. If the UV calculation needs to change, modify the logic inside the `if (j === undefined)` block, specifically the calculation of `[u, v]`.

## Contracts & pitfalls
- `MeshBake.bake` assumes that `raw.positions`, `raw.normals`, and `raw.uvs` are correctly sized arrays where the length is divisible by 3 (for positions/normals) or 2 (for UVs). Missing data defaults to zero/neutral values.
- `MeshBake.boxUnwrap` relies on the `tile` function returning a value within the range that `Math.floor` and subsequent clamping can handle correctly relative to `tiles`.
- The `bounds` method assumes the Y-axis corresponds to the second component (index 1) of the position vector for height calculation.
- `MeshBake.clamp01` is a private helper; do not rely on it being available outside the class scope.

## Configuration
No configuration.
