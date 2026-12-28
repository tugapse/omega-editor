# AssetKinds (`src/editor/assets/explorer/asset-kinds.ts`)

This file defines the canonical list of all recognized asset types within the editor, detailing their extensions, icons, and how they should be handled by the explorer view.

## Look here to
- determine the correct `AssetOpenAction` for a specific file extension
- find the `AssetKind` associated with a given asset type string
- see which extensions map to a specific asset type like 'scene' or 'prefab'
- check the default folder structure for different asset kinds
- identify which assets are marked as `editorOnly`
- find the fallback `AssetKind` used when a type or extension is unknown

## Not here
- The definition of `AssetDocumentFormat` structure, which is used within `AssetKind`
- The specific logic for how the API derives an asset type from an extension (mentioned in comments)
- The implementation of the `AssetKinds.ofType` or `AssetKinds.ofExtension` methods
- The definition of the `AssetOpenAction` union type itself

## How it works
### Initialization of Asset Maps
1. The `ASSET_KINDS` array is defined, containing concrete instances of `AssetKind` for every supported file type.
2. `FOLDER_KIND` is defined as a special `AssetKind` representing directories.
3. `BY_TYPE` is constructed as a Map, mapping every asset type string to its corresponding `AssetKind` from `ASSET_KINDS` and `FOLDER_KIND`.
4. `BY_EXTENSION` is constructed as a Map, mapping every individual file extension string to its corresponding `AssetKind` from `ASSET_KINDS`.
5. The `RAW` kind is retrieved from `BY_TYPE` as the default fallback.

### Finding Asset Kind by Type
1. `AssetKinds.ofType(type)` is called with an asset type string.
2. It attempts to retrieve the `AssetKind` from `BY_TYPE` using the input `type`.
3. If the type is not found in `BY_TYPE`, it returns the `RAW` kind.

### Finding Asset Kind by Extension
1. `AssetKinds.ofExtension(extension)` is called with a lowercase extension string.
2. It attempts to retrieve the `AssetKind` from `BY_EXTENSION` using the input `extension`.
3. If the extension is not found in `BY_EXTENSION`, it returns the `RAW` kind.

## Changing it
### Adding a new file type (e.g., 'newtype')
1. Define a new object conforming to `AssetKind` with the desired `type`, `extensions`, `icon`, `labelKey`, and other properties.
2. Add this new object to the `ASSET_KINDS` array.
3. Ensure the new type is correctly registered in the external API system if necessary (as implied by comments).

### Changing the default folder for an existing type
1. Locate the specific `AssetKind` object within the `ASSET_KINDS` array that corresponds to the desired type.
2. Modify the `folder` property of that object.

## Contracts & pitfalls
- The `extensions` array must contain lowercase extensions without the dot.
- The `type` string must correspond to a known asset type, or the fallback `RAW` kind will be used.
- The `ASSET_KINDS` array defines the source of truth for all explorer mappings; changes here affect `BY_TYPE` and `BY_EXTENSION`.
- Assets with `document` property must adhere to the `AssetDocumentFormat` structure.
- The `raw` kind has an empty `extensions` array and serves as the ultimate fallback.

## Configuration
No configuration.
