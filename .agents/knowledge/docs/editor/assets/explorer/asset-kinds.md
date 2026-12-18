# AssetKinds (`src/editor/assets/explorer/asset-kinds.ts`)

This file defines the structure and catalog of all recognized project file types (AssetKinds) used by the editor's asset explorer, mapping extensions, types, and associated metadata.

## Look here to
- How to register a new file type (extension, icon, label) in the explorer?
- What is the difference between an asset that is `editorOnly` versus one that the game loads?
- Where is the list of all supported file extensions and their corresponding asset types?
- How does the system determine the `AssetKind` given only a file extension or a known asset type?

## Not here
- The specific icon names used (e.g., 'fa-film') are referenced via `labelKey` which points to the asset_paths catalog.
- The definition of an editor document format is detailed in [editor-document.ts](/editor/assets/explorer/editor-document.ts).
- The actual API types derived from these kinds are referenced in `omega-api`.

## How it works
### Initialization of Kind Maps
1. The `ASSET_KINDS` array is defined, listing all known file types with their properties (extensions, icons, etc.).
2. The `FOLDER_KIND` is defined as a special kind for directories.
3. `BY_TYPE` map is created by iterating over `ASSET_KINDS` and `FOLDER_KIND` to map asset types to their `AssetKind`.
4. `BY_EXTENSION` map is created by flattening all extensions from `ASSET_KINDS` and mapping each extension to its corresponding `AssetKind`.
5. The `RAW` kind is retrieved from `BY_TYPE` as the fallback for unknown types.

### Determining AssetKind by Type
1. The `AssetKinds.ofType(type)` method is called.
2. It attempts to retrieve the `AssetKind` from `BY_TYPE` using the provided `type`.
3. If the type is not found in `BY_TYPE`, it returns the `RAW` kind.

### Determining AssetKind by Extension
1. The `AssetKinds.ofExtension(extension)` method is called.
2. It attempts to retrieve the `AssetKind` from `BY_EXTENSION` using the provided `extension`.
3. If the extension is not found in `BY_EXTENSION`, it returns the `RAW` kind.

## Changing it
### Adding a New File Type
1. Define a new object conforming to `AssetKind` and add it to the `ASSET_KINDS` array.
2. Ensure the `type` string corresponds to a valid API type if the asset is intended for the game.
3. If the new type requires a specific opening behavior, set the `open` property using values from `AssetOpenAction`.
4. If the asset is an editor document, provide the `document` property containing the `id` and `version`.

### Changing Default Behavior for Unknown Files
1. Modify the `RAW` kind definition or the logic within `AssetKinds.ofType` or `AssetKinds.ofExtension` to change the default fallback behavior.

## Contracts & pitfalls
- The `extensions` array in `AssetKind` must contain lowercase extensions without the dot.
- The `ASSET_KINDS` array is the single source of truth for all recognized file types; derived maps (`BY_TYPE`, `BY_EXTENSION`) must remain consistent with it.
- If an asset type is not explicitly defined in `ASSET_KINDS`, it defaults to the `raw` kind via `AssetKinds.ofType`.
- The `raw` kind has an empty `extensions` array and serves as the ultimate fallback.

## Configuration
No configuration.
