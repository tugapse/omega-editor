# PropBinReader (`src/editor/props/format/prop-bin-reader.ts`)

This file is responsible for parsing and interpreting the binary format of baked prop files (.prop.bin), providing structured access to mesh data, textures, and prop metadata.

## Look here to
- How do I read a .prop.bin file from raw bytes?
- What are the structural constraints of the header data in a baked prop?
- Where is the logic to extract a specific mesh variant and LOD from the file?
- How can I check if the file is a valid baked prop before parsing?

## Not here
- The definition of the mesh structure itself: contained in `PropBinMesh` interface.
- The definition of texture metadata: contained in `PropBinTexture` interface.
- The specific implementation of JSON parsing for the header: handled internally by `JSON.parse`.

## How it works
### Reading a baked prop
1. Input `data` (ArrayBuffer or Uint8Array) is converted to `Uint8Array` (`bytes`).
2. Input is checked for alignment (must be a multiple of 4 bytes) and minimum length (must be >= 12 bytes).
3. Magic bytes (`'OPRP'`) are read and validated against `PROP_BIN_MAGIC`.
4. Version (`u32` at offset 4) is read and checked against `PROP_BIN_VERSION`.
5. Header length (`u32` at offset 8) is read, and the header JSON is extracted and parsed.
6. The header's `vertexFloats` count is validated against `PROP_VERTEX_FLOATS`.
7. Block offsets for vertices and indices are validated against file boundaries using the `block` helper.
8. `Float32Array` (vertices) and `Uint16Array` or `Uint32Array` (indices) are created as views into the underlying buffer using the offsets from the header.
9. Mesh bounds are validated against the total vertex/index counts.
10. A `PropBin` object is returned, containing the header, raw vertex/index arrays, and methods (`mesh`, `texture`) to access specific data views.

### Accessing a specific mesh
1. The `mesh(variant, lod)` method searches `header.meshes` for a matching `variant` and `lod`.
2. If found, it returns a new object containing `vertices` and `indices` subarrays, correctly slicing the main buffer views based on the mesh's `firstVertex`/`firstIndex` and `vertexCount`/`indexCount`.
3. If no match is found, it returns `null`.

### Accessing a texture
1. The `texture(name)` method looks up the texture metadata in `header.textures` using the provided name (`'albedo'` or `'normal'`).
2. It validates that the texture offset and length do not exceed the file size.
3. If valid, it returns a `Uint8Array` subarray representing the PNG bytes. Otherwise, it returns `null`.

## Changing it
### Modifying the expected vertex layout
1. Update `PROP_VERTEX_FLOATS` constant in `src/editor/props/format/prop-bin-reader.ts`.
2. Update the corresponding logic in `PropBinReader.read` to validate against the new constant.
3. Update any consuming code that relies on `PROP_VERTEX_FLOATS` to match the new layout.

### Changing index type support
1. Modify the logic within `PropBinReader.read` to handle a new index type (e.g., 'u32_custom').
2. Update the `header.indices.type` check and the corresponding array instantiation (`Uint16Array` vs `Uint32Array`).
3. Update the `mesh` method's subarray logic if the new type affects indexing.

## Contracts & pitfalls
- The file must start with the magic bytes `OPRP` at offset 0.
- The header JSON must be valid UTF-8 and must be padded to a multiple of 4 bytes.
- All offsets specified in `PropBinHeader` must be multiples of 4 bytes, and must fall within the file boundaries.
- The vertex data must contain exactly `PROP_VERTEX_FLOATS` floats per vertex, as enforced by `header.vertexFloats`.
- The `mesh` method returns views (subarrays) into the main buffer; modifying these views modifies the underlying file data.
- The `texture` method returns a copy of the texture bytes if the offset/length check passes, but this should be verified against the underlying buffer slice behavior.

## Configuration
No configuration.
