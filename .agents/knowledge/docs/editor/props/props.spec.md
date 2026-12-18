# props.spec.ts (`src/editor/props/props.spec.ts`)

This file contains unit tests verifying the serialization, baking, and generation logic for property assets, including mesh formats, binary file structures, and procedural generation rules.

## Look here to
- verify the exact float layout when baking a mesh using `MeshBake.bake`
- check how `MeshBake.boxUnwrap` handles UV coordinates across tiled planes
- confirm the structure and reading behavior of the `.prop.bin` format using `PropBinReader` and `PropBinWriter`
- validate the mesh generation process for 'rock' and 'grass' categories using `PropBake.geometry`
- ensure that `PropDocumentFile` correctly handles and repairs malformed property documents
- test the tiling behavior of generated textures using `TextureNoise.tile`

## Not here
- The definition of the core property document structure: see [editor/assets/documents/editor-document.md](/editor/assets/documents/editor-document.md).
- The implementation details of mesh baking: see [editor/props/bake/mesh-bake.md](/editor/props/bake/mesh-bake.md).
- The specific logic for grass tuft generation: see [editor/props/generators/grass-generator.md](/editor/props/generators/grass-generator.md).

## How it works
### Baked Vertex Format Verification
1. Call `MeshBake.bake` with a `quad()` to generate a mesh.
2. Assert the vertex count matches $4 \times \text{VERTEX\_FLOATS}$.
3. Verify specific vertex components (e.g., UV, normal, extra data) at known offsets to confirm the interleaved structure.
4. Call `MeshBake.boxUnwrap` on a `quad()` to test tiling, asserting UVs fall within the expected range $[0.5, 1]$ for the second tile.
5. Call `MeshBake.boxUnwrap` on a bent mesh to confirm correct vertex splitting at shared corners.

### .prop.bin Serialization/Deserialization
1. Use `PropBinWriter.write` to serialize a complex object containing meshes, textures, and property metadata (e.g., 'stone' category).
2. Pass the resulting bytes to `PropBinReader.read` and assert header fields (category, index type, variants).
3. Verify that reading a mesh (`bin.mesh(v, l)`) returns the correct vertex data from the original bake.
4. Test edge case where vertex count exceeds 65535, asserting the index type switches to 'u32'.
5. Attempt to read invalid byte sequences or non-prop formats, expecting `PropBinError`.

### Rock Bake Geometry Generation
1. Create a property document (`PropDefaults.create('rock')`) and configure LOD levels.
2. Call `PropBake.geometry(doc)` to generate the mesh structure.
3. Assert the number of generated meshes matches $2 \times \text{variants} \times \text{levels}$.
4. Verify that triangle counts decrease across LOD levels.
5. Call `PropBake.geometry` with a material configuration to confirm texture generation logic (e.g., moss tile size changes).

### Grass Bake Geometry Generation
1. Create a grass document (`PropDefaults.create('grass')`).
2. Call `PropBake.geometry(doc)` and then `PropBake.binInput(doc, g)` to create the input for serialization.
3. Assert the resulting input indicates 'grass' wind type and `doubleSided` is true.
4. Inspect the generated mesh vertices to confirm wind level and wind phase are correctly calculated based on UVs.
5. Test `PropDocumentFile.from` to ensure category validation correctly defaults the generator to 'rock' if 'grass' is specified for a 'stone' category.

## Changing it
### Modifying Vertex Layout Interleaving
1. Locate the `quad()` function or the `MeshBake.bake` usage within the tests.
2. Adjust the expected values in the assertions (e.g., `expect(m.vertices[v2 + VERTEX_LAYOUT.uv.offset + 1]).toBe(1);`) to match the desired new layout.
3. If changing the layout requires a change in how data is packed, update the definition of `VERTEX_LAYOUT` in [editor/props/format/prop-vertices.ts](/editor/props/format/prop-vertices.ts).

### Changing Binary Format Structure
1. Modify the data structure passed to `PropBinWriter.write` (e.g., changing the structure of `footprint` or `collision`).
2. Update the assertions in the `PropBinReader.read` tests to expect the new structure or values.
3. If the change affects index size handling, modify the logic within `PropBinReader` to handle the new maximum vertex count.

### Altering Grass Tuft Generation
1. Modify the input recipe passed to `GrassGenerator.tuftAt` within the grass bake tests.
2. Adjust the expected values in the assertions (e.g., `expect(m.vertices[o + X + EXTRA.windLevel]).toBeCloseTo(m.vertices[o + V] ** 2, 5);`) to reflect the new generation logic.
3. If the generator logic itself changes, modify the source file for the generator ([editor/props/generators/grass-generator.ts](/editor/props/generators/grass-generator.ts)).

## Contracts & pitfalls
- The baked vertex format *must* maintain the 12-float interleaving structure (Position, Normal, UV, Extra) as defined by `VERTEX_FLOATS`.
- `PropBinReader` strictly requires the input bytes to start with a valid header; providing misaligned or invalid data will throw `PropBinError`.
- When reading a `.prop.bin`, the system relies on the mesh structure being consistent across all LODs and variants for correct indexing.
- `PropDocumentFile` performs aggressive field repair (e.g., setting `category` to 'stone' if invalid), which should be understood before modifying input validation.

## Configuration
No configuration.
