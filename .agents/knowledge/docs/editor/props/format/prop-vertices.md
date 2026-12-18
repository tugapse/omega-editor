# PropVertices (`editor/props/format/prop-vertices.ts`)

This file defines the fixed data layout and structure for interleaved vertex data used in baked prop meshes for the engine.

## Look here to
- Determine the total number of floats per vertex for a baked prop.
- Find the byte size of a single vertex structure.
- Locate the specific offset for the `uv` coordinates within the vertex data.
- Understand the structure of the `BakedMesh` interface used for prop data.
- Implement logic to count the number of vertices given a `BakedMesh`.

## Not here
- Logic for loading or parsing `BakedMesh` data from disk.
- Shader program definitions that consume this vertex layout.

## How it works
### Calculating Vertex Count
1. Call `PropVertices.count(mesh)` with a `BakedMesh` instance.
2. The function returns `mesh.vertices.length / VERTEX_FLOATS`, where `VERTEX_FLOATS` is the constant 12.

## Changing it
### Modifying the Vertex Data Layout
1. Update `VERTEX_FLOATS` and `VERTEX_BYTES` if the number of attributes changes.
2. Adjust the offsets and sizes within `VERTEX_LAYOUT` to match the new data structure.
3. Update the `EXTRA` object if the meaning or count of fields within the `extra` attribute changes.

## Contracts & pitfalls
- The vertex data format is fixed and requires a single shader program for all props.
- The `BakedMesh.vertices` array must contain data structured exactly as defined by `VERTEX_LAYOUT`.
- The `PropVertices.count` function assumes `mesh.vertices.length` is perfectly divisible by `VERTEX_FLOATS`.

## Configuration
No configuration.
