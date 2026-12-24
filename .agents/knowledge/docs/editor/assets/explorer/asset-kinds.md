# AssetKinds (`src/editor/assets/explorer/asset-kinds.ts`)

This file defines the structure and catalog of all recognized project file types (AssetKinds) used by the editor's asset explorer, mapping extensions to specific behaviors and metadata.

## Look here to
- Determine the correct `AssetKind` for a given file extension.
- Find the specific `AssetOpenAction` associated with a file type.
- See which file types are designated as `editorOnly`.
- Identify the default folder structure for different asset types.
- Check the defined `AssetDocumentFormat` for specific file types like 'relief' or 'prop'.

## Not here
- The definition of `AssetOpenAction` values themselves (e.g., 'scene', 'code').
- The implementation details of how the API derives asset types (mentioned in the file's description).
- The actual content or structure of the documents referenced by `AssetDocumentFormat`.

## How it works
### Asset Kind Lookup
1. The system initializes `ASSET_KINDS`, a list containing definitions for all known file types, including a fallback 'raw' kind.
2. It constructs two lookup maps: `BY_TYPE` (mapping asset type string to `AssetKind`) and `BY_EXTENSION` (mapping extension string to `AssetKind`).
3. The `AssetKinds.ofType(type)` method uses `BY_TYPE` to retrieve the corresponding `AssetKind`, defaulting to the 'raw' kind if the type is unknown.
4. The `AssetKinds.ofExtension(extension)` method uses `BY_EXTENSION` to retrieve the corresponding `AssetKind`, defaulting to the 'raw' kind if the extension is unknown.

## Changing it
### Adding a new file type
1. Define a new object conforming to `AssetKind` and add it to the `ASSET_KINDS` array.
2. Ensure the new type has a unique `type` string and appropriate `extensions`.
3. If the new type requires specific behavior (like opening a document), set the `open` or `document` fields accordingly.

### Modifying existing file type behavior
1. Locate the specific entry in the `ASSET_KINDS` array corresponding to the desired file type.
2. Update properties such as `extensions`, `icon`, `open`, or `document` to reflect the new behavior.

## Contracts & pitfalls
- The `ASSET_KINDS` array defines the authoritative list; changes here affect all derived tables used by the explorer.
- The `AssetKinds.ofType` and `AssetKinds.ofExtension` methods default to the 'raw' kind for any input not explicitly defined in `ASSET_KINDS`.
- File types marked with `editorOnly: true` are only read by the editor and are not intended for game loading.
- The `raw` kind has an empty `extensions` array, meaning it is the catch-all for unknown extensions.

## Configuration
No configuration.
