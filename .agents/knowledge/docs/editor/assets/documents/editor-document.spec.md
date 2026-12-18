# editor-document.spec.ts (`editor/assets/documents/editor-document.spec.ts`)

This file contains unit tests verifying the read/write serialization, version migration logic, error handling, and binary packing/unpacking mechanisms for editor documents.

## Look here to
- verify the basic round-trip serialization using `EditorDocuments.write` and `EditorDocuments.read`
- test the automatic migration of document versions when reading older formats
- check how `EditorDocuments.read` handles invalid formats, newer versions, or malformed JSON
- confirm that `BlobPack.pack` correctly serializes typed arrays (like `Uint8Array` and `Float32Array`)
- verify that `BlobPack.unpack` correctly handles boundary conditions where data extends past the provided byte buffer

## Not here
- The implementation details of document serialization/deserialization: found in [editor/assets/documents/editor-document.md](/editor/assets/documents/editor-document.md).
- The implementation details of binary packing: found in [editor/assets/documents/blob-pack.md](/editor/assets/documents/blob-pack.md).

## How it works
### Testing serialization and migration flow
1. Call `EditorDocuments.write(format, data)` to serialize data into a text representation.
2. Call `EditorDocuments.read(text, format)` to deserialize the text back into a document object.
3. Assert that the resulting document matches the input data and format metadata.
4. For migration tests, provide a serialized string from an older version (e.g., version 1).
5. Call `EditorDocuments.read` providing a migration map (e.g., `{ 1: ..., 2: ... }`).
6. Assert that the final document reflects the state after applying all specified migrations up to the target version.

### Testing error handling flow
1. Attempt to call `EditorDocuments.read` with inputs designed to fail (e.g., wrong format string, version number higher than expected, invalid JSON).
2. Use a helper function to catch the thrown `DocumentError`.
3. Assert that the caught error reason matches the expected failure type ('format', 'newer', 'json', etc.).

### Testing BlobPack flow
1. Call `BlobPack.pack({ mask, heights }, 'x.bin')` to serialize typed arrays into bytes and generate a table.
2. Assert the structure and content of the generated `table` and `bytes`.
3. Call `BlobPack.unpack(bytes, table)` to deserialize the bytes back into objects.
4. Assert that the unpacked data matches the original input data.
5. Test boundary conditions by calling `BlobPack.unpack` with a byte array smaller than required by the table entries.

## Changing it
### Modifying document migration logic
1. Locate the test case `it('migrates older versions one step at a time')`.
2. Update the migration functions provided to `EditorDocuments.read` to reflect the new transformation logic.
3. Ensure the expected final state in the assertion matches the new transformation.

### Testing serialization failure modes
1. Locate the test case `it('refuses another format, a newer version, bad JSON and a missing migration')`.
2. Modify the input strings or the `format` object passed to `EditorDocuments.read` to test a new failure condition.
3. Update the expected error reason in the assertion accordingly.

## Contracts & pitfalls
- `EditorDocuments.read` relies on the provided `format` object matching the format ID used during writing.
- The migration functions provided to `EditorDocuments.read` must correctly handle the input document structure for their respective version numbers.
- `BlobPack.unpack` will return `undefined` for any entry in the `table` whose required data extends beyond the length of the provided `bytes` buffer.

## Configuration
No configuration.
