# ProceduralPrimitives (`src/editor/scene/procedural-primitives.ts`)

This file defines custom geometric shapes, `CylinderPrimitive` and `TorusPrimitive`, which extend `MeshData` to provide engine-generated mesh data for use in scenes.

## Look here to
- implement a new standard primitive shape for the scene graph
- modify the default parameters (radius, height, slices) for a `CylinderPrimitive`
- adjust the segment counts or radii for generating a `TorusPrimitive`
- understand how custom meshes are loaded into the scene as `MeshData`

## Not here
- Engine-specific mesh rendering or material application logic (handled by `omega-game-engine`).
- Scene loading/saving mechanisms (handled by components that use `MeshData`).

## How it works
### Building CylinderPrimitive
1. Initialize arrays for vertices, normals, uvs, and indices.
2. Generate side geometry: Loop twice (for top and bottom caps), calculating vertices, normals, and uvs based on `radius`, `height`, and `slices`.
3. Generate side indices: Loop through `slices` to create quad indices connecting the side vertices.
4. Generate cap geometry: Loop for `top` (true/false) to create a center vertex and a ring of vertices for each cap.
5. Generate cap indices: Loop through `slices` to create triangle indices connecting the center vertex to the ring vertices.
6. Call `super(vertices, normals, uvs, indices)` to finalize the `MeshData`.

### Building TorusPrimitive
1. Initialize arrays for vertices, normals, uvs, and indices.
2. Outer loop iterates through `tubularSegments` (controlling the major ring position, `phi`).
3. Inner loop iterates through `radialSegments` (controlling the cross-section position, `theta`).
4. Calculate vertex coordinates, normals, and UVs based on `radius`, `tubeRadius`, `phi`, and `theta`.
5. Generate indices: Nested loops iterate through segments to create quad indices connecting the vertices of the torus cross-section.
6. Call `super(vertices, normals, uvs, indices)` to finalize the `MeshData`.

## Changing it
### Adding a new primitive shape
1. Create a new class extending `MeshData` in this file.
2. Implement the constructor, calculating vertices, normals, uvs, and indices based on the desired geometry logic.
3. Call `super(vertices, normals, uvs, indices)` in the constructor.
4. Update any external systems that might query for available primitives (if such a registry exists outside this file).

## Contracts & pitfalls
- The generated meshes must adhere to the vertex layout and winding order expected by `omega-game-engine`'s `MeshData`.
- `CylinderPrimitive` assumes a Y-axis alignment for height.
- `TorusPrimitive` assumes the torus lies on the XZ plane.
- The UV mapping in `TorusPrimitive` uses `[u, v]` where `u` corresponds to radial segments and `v` corresponds to tubular segments.

## Configuration
No configuration.
