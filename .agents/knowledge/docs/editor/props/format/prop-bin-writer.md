# PropBinWriter (`editor/props/format/prop-bin-writer.ts`)

This file is responsible for serializing a complete set of prop data, including meshes, textures, and metadata, into a binary format (`.prop.bin`).

## Look here to
- How to generate the raw bytes for a baked prop file?
- What is the structure of the `PropBinInput` required for writing?
- How to adjust the binary layout when vertex counts exceed 16-bit limits?
- Where is the logic for calculating texture offsets within the binary?

## Not here
- The binary layout specification: defined in [./prop-bin-reader.ts](/editor/props/format/prop-bin-reader.md).
- The definition of mesh vertex/index data: found in [./prop-vertices.ts](/editor/props/format/prop-vertices.ts).
- The specific types for prop categories, collisions, etc.: defined in [../prop-types.ts](/editor/props/format/prop-types.ts).

## How it works
### Writing a baked prop
1. Determine if indices require 32-bit (`u32`) or 16-bit (`u16`) based on the largest mesh vertex count (`wide` flag).
2. Iterate through `input.meshes` to calculate total vertex/index counts and record per-mesh offsets (`firstVertex`, `firstIndex`).
3. Construct a preliminary `PropBinHeader` structure, using placeholder offsets.
4. Call `layout(headerBytes)` to calculate required offsets for vertices, indices, and textures, which determines the final size of the header block.
5. Use a fixed-point iteration loop (up to 4 times) to refine the header offsets:
    a. Encode the `PropBinHeader` using the current layout offsets.
    b. Check if the calculated header size (`PropBinWriter.align4(next.length)`) matches the previous iteration's size.
    c. If settled, break; otherwise, recalculate the layout (`l = layout(json.length)`) and continue.
6. Allocate the final `Uint8Array` based on the final layout size (`l.end`).
7. Write the magic number and version into the first 8 bytes.
8. Write the finalized JSON header bytes into the reserved header area.
9. Write the raw vertex data (`Float32Array`) and index data (`Uint32Array` or `Uint16Array`) at their calculated offsets.
10. Copy texture byte data into the appropriate texture offsets within the output buffer.

## Changing it
### Modifying the index size determination
1. Locate the `wide` calculation within `PropBinWriter.write`.
2. Change the condition checking `input.meshes.some((m) => PropVertices.count(m.mesh) > 0xffff)` to reflect a different threshold.
3. Ensure that the resulting `indexSize` variable is correctly used when creating the `indices` array view.

### Altering texture storage order
1. Modify the `TEXTURES` constant array in `PropBinWriter.ts`.
2. If the order changes, verify that the logic in the final loop correctly maps the input textures (`input.textures[name]`) to the calculated texture offsets (`l.textures[name]`).

## Contracts & pitfalls
- The iterative header calculation relies on the `layout` function correctly determining the final size based on the header's JSON length.
- The initial header construction uses placeholder offsets (0), which must be correctly resolved by the iterative process.
- The index type (`u32` vs `u16`) is strictly determined by the maximum vertex count across all meshes.
- Texture data must be present in `input.textures` for the corresponding name in `TEXTURES` if it is to be written.

## Configuration
No configuration.
