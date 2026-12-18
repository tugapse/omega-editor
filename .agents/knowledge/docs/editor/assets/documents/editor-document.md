# EditorDocuments (`src/editor/assets/documents/editor-document.ts`)

This file defines the structure and static methods for reading and writing editor-specific documents, which are stored as a JSON envelope paired with an optional binary blob file.

## Look here to
- How do I serialize a document into the required JSON envelope format?
- What is the process for upgrading an old document version to the current editor version?
- How do I validate if a loaded document is of the correct format and not newer than the editor?
- Where is the structure for referencing binary data (blobs) stored?

## Not here
- The actual loading or saving of the file system contents (this is handled by the caller).
- The definition of `AssetDocumentFormat` itself (it is imported from [../explorer/asset-kinds.md](/src/explorer/asset-kinds.md)).
- The specific logic for data migration functions (these are passed in as `migrations`).

## How it works
### Writing a Document
1. Call `EditorDocuments.write(format, data, blobs?)`.
2. An `DocumentEnvelope` is constructed using `format.id`, `format.version`, the provided `data`, and optionally the `blobs` table.
3. The envelope is serialized to an indented JSON string using `JSON.stringify(envelope, null, 2)`.

### Reading and Migrating a Document
1. Call `EditorDocuments.read(text, format, migrations?)`.
2. The input `text` is parsed using `JSON.parse()`; failure throws `DocumentError('json')`.
3. The envelope is validated: it must exist, be an object, and have `envelope.format` matching `format.id`. Failure throws `DocumentError('format')`.
4. The starting version (`from`) is determined from `envelope.version` or defaults to 1.
5. If `from > format.version`, `DocumentError('newer')` is thrown.
6. A loop iterates from `from` up to (but not including) `format.version`.
7. In each iteration, the corresponding migration function (`migrations[v]`) is retrieved; if missing, `DocumentError('format')` is thrown.
8. The document data is updated by applying the migration: `data = migrate(data)`.
9. The final envelope is returned, explicitly setting the version to `format.version` and casting the data to type `T`.

## Changing it
### Modifying Document Serialization Format
1. Update the structure of the `DocumentEnvelope` interface if new top-level fields are required.
2. Update the `EditorDocuments.write` method to include the new field in the envelope construction.
3. Ensure any consumers of the JSON output are aware of the change.

### Implementing a New Version Migration
1. Define a new function matching the `Migration` type signature: `(data: any) => any`.
2. Register this function in the caller's `migrations` map, keyed by the starting version number (e.g., `migrations[n] = myMigrationFunction`).
3. If the change affects how data is structured, ensure the migration function correctly transforms the data structure from version $n$ to $n+1$.

## Contracts & pitfalls
- The `offset` in `BlobEntry` must be a multiple of 4.
- The `BlobTable.file` name must correspond to a file located in the document's folder.
- The `read` method assumes that if `envelope.version` is not an integer, it defaults to version 1.
- The `read` method relies on the caller providing all necessary migration functions in the `migrations` map for every version gap between the loaded version and the current editor version.

## Configuration
No configuration.
