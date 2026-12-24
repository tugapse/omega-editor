# Preview Meshes (`src/editor/shader-graph/preview/preview-meshes.ts`)

This file defines the geometric data structures and functions necessary to generate preview meshes (sphere, cube, plane) used within the shader graph editor.

## Look here to
- How do I generate a sphere mesh with custom resolution?
- What is the required vertex layout (stride) for preview meshes?
- How can I instantiate a specific shape mesh (sphere, cube, or plane)?
- Where is the logic for generating the cube's vertices and indices?

## Not here
- Logic for rendering the generated meshes is not present here.
- Definitions for `V3` or `PreviewShape` are used but not defined in this file.

## How it works
### Generating a Sphere Mesh
1. The `sphere(rings, segments)` function iterates through rings (`r`) and segments (`g`) to calculate vertex positions, normals, UVs, tangents, and bitangents.
2. The `push` helper function aggregates these 14 floats per vertex into the `v` array.
3. Index generation iterates over the calculated vertices to form triangles, creating the final `PreviewMesh`.

### Generating a Cube Mesh
1. The `cube()` function iterates over a predefined set of six faces, each containing specific normal, tangent, and bitangent vectors.
2. For each face, four vertices are calculated based on the face's vectors and UV coordinates (`u`, `w`).
3. The `push` helper function populates the vertex data (`v`).
4. Indices are pushed to form two triangles per face, resulting in the final `PreviewMesh`.

### Generating a Plane Mesh
1. The `plane()` function calculates four vertices corresponding to the corners of a unit plane, using specific positional offsets.
2. The `push` helper function populates the vertex data (`v`).
3. A fixed set of indices `[0, 1, 2, 0, 2, 3]` is used to form the two triangles of the plane.

### Selecting a Shape Mesh
1. The `previewMesh(shape)` function acts as a dispatcher, calling `cube()`, `plane()`, or `sphere()` based on the input `PreviewShape`.

## Changing it
### Adjusting Sphere Resolution
1. Modify the default arguments (`rings` and `segments`) within the `sphere` function signature.
2. If custom resolution is needed, call `previewMesh('sphere')` passing the desired resolution parameters to `sphere()` before calling `previewMesh`.

### Modifying Cube Geometry
1. Update the `faces` array within the `cube()` function to change the normal, tangent, or bitangent vectors for any face.
2. Adjust the scaling factor `0.8` within the vertex calculation loop in `cube()` to change the overall size of the cube.

## Contracts & pitfalls
- The vertex data must strictly adhere to the `PREVIEW_STRIDE` of 14 floats (position 3, normal 3, uv 2, tangent 3, bitangent 3).
- The `sphere` function uses specific mathematical formulas for tangent and bitangent calculation which must remain consistent if the vertex layout is changed.
- The `cube` function relies on the fixed structure of the `faces` array for its geometry definition.

## Configuration
No configuration.
