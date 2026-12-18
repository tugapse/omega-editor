# BlobPack (`src/editor/assets/documents/blob-pack.ts`)

This class provides static methods to serialize (pack) and deserialize (unpack) structured arrays from a document into a single binary buffer, along with a lookup table.

## Look here to
- How to serialize a set of named arrays into a single byte buffer.
- How to reconstruct named arrays from a binary buffer and its associated table.
- What the byte alignment rules are when packing arrays into the binary.
- How to handle the conversion between `Float32Array` and byte representation during packing.

## Not here
- The definition of `BlobEntry` or `BlobTable` structures themselves (defined in [editor/assets/documents/editor-document.md](/editor/assets/documents/editor-document.md)).
- The specific implementation of array types beyond `Float32Array` and `u8` (handled by the type check in `pack`).

## How it works
### Packing arrays into binary
1. Iterate over `arrays` to determine the required size for the binary buffer, calculating size based on array length and type, ensuring alignment to 4 bytes.
2. Initialize a `Uint8Array` of the calculated total `size`.
3. Iterate over `arrays` again, using `bytes.set` to copy the raw buffer data of each array into the correct offset within the `bytes` buffer, recording the location in `entries`.
4. Return the resulting `bytes` and the constructed `table`.

### Unpacking binary into arrays
1. Convert the input `bytes` (which can be `ArrayBuffer` or `Uint8Array`) into a `Uint8Array` called `all`.
2. Iterate over the `table.entries`.
3. For each entry, determine the size per element (`4` for 'f32', `1` otherwise).
4. Check if the calculated end offset (`e.offset + e.length * size`) exceeds the buffer length; if so, skip the entry.
5. Slice the required segment from `all` and create a new typed array (`Float32Array` or standard array) to return in `out`.
6. Return the resulting `BlobArrays` object.

## Changing it
### Changing array alignment or byte ordering
1. Modify the size calculation logic within `BlobPack.pack` to change the alignment factor or byte order assumption.
2. Update the documentation/comments to reflect the new alignment or endianness requirement.

### Supporting a new array type (e.g., Int16Array)
1. Update the type check in `BlobPack.pack` to recognize the new array type.
2. Update the size calculation logic in `BlobPack.pack` to use the correct byte length for the new type.
3. Update the size determination logic in `BlobPack.unpack` to correctly calculate `size` for the new type.

## Contracts & pitfalls
- The `pack` function assumes all arrays are either `Float32Array` or byte-sized arrays (`u8`).
- The `pack` function enforces 4-byte alignment for all array data within the resulting binary buffer.
- The `unpack` function relies on the `BlobTable` being perfectly consistent with how the data was packed; offsets and lengths must match.
- Entries whose calculated end point exceeds the actual `bytes` length are silently skipped during unpacking.

## Configuration
No configuration.
