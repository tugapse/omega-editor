# ParticleMeshes (`editor/scene/entities/particle-meshes.ts`)

This file provides static methods to generate `MeshData` objects from predefined primitive definitions used for particle rendering.

## Look here to
- How to generate `MeshData` from a `PrimitiveDefinition`?
- Where is the list of all available primitive shapes for particles?
- How is the bounding box calculated and normalized for a primitive mesh?

## Not here
- The definition of `MeshData`: provided by `omega-game-engine`.
- The definition of `PrimitiveDefinition` or `PRIMITIVES`: provided by `./primitive-factory`.

## How it works
### Generating MeshData from PrimitiveDefinition
1. `ParticleMeshes.make(primitive)` is called with a `PrimitiveDefinition`.
2. The function initializes bounding box limits (`low`, `high`) to track vertex extents.
3. It iterates over all vertices in `primitive.meshData()` to determine the minimum and maximum coordinates for each axis.
4. It calculates `across`, the maximum extent across all axes, defaulting to 1 if no extent is found.
5. It normalizes all vertices by translating them to the center of the bounding box and scaling them by `across`.
6. A new `MeshData` instance is created and returned using the original vertex, normal, UV, and index data from the primitive.

## Changing it
### Modifying the mesh generation process
1. Update the logic within `ParticleMeshes.make` if the normalization or bounding box calculation needs adjustment.
2. Ensure that any changes to vertex processing are consistent with how `MeshData` expects its input data structure.

## Contracts & pitfalls
- The `make` method assumes that `primitive.meshData()` provides valid vertex, normal, UV, and index arrays.
- The normalization process centers and scales the mesh based on its calculated bounding box (`across`); this transformation is permanent for the returned `MeshData`.
- The returned `MeshData` contains the *normalized* vertices, not the original coordinates.

## Configuration
No configuration.
