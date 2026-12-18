# AssetTypes (`editor/assets/explorer/asset-types.ts`)

This file provides static methods to determine, label, and assign icons to assets based on their file name extensions.

## Look here to
- How to map a file name string to its corresponding asset type?
- Where to get the localized display name for an asset type?
- How to retrieve the Font Awesome icon class for a specific asset type?
- What determines the asset type from a file name?

## Not here
- The definition of asset kinds or extensions: found in [editor/assets/explorer/asset-kinds.md](/editor/assets/explorer/asset-kinds.md) and [editor/assets/explorer/asset-paths.md](/editor/assets/explorer/asset-paths.md).
- The localization mechanism itself: handled by [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Determining Asset Type from Name
1. Call `AssetTypes.ofName(name)` with the file name string.
2. This calls `AssetPaths.extension(name)` to get the extension information.
3. This passes the extension information to `AssetKinds.ofExtension(...)` to determine the type.
4. The resulting type string is returned, defaulting to 'raw' if no match is found.

### Getting Localized Label
1. Call `AssetTypes.label(type)` with the asset type string.
2. This uses the scoped translation function `tr` (which accesses `editor.asset_explorer.asset_paths`) to look up the label key from `AssetKinds.ofType(type).labelKey`.
3. The localized string is returned, defaulting to the 'raw' label.

### Getting Icon Class
1. Call `AssetTypes.icon(type)` with the asset type string.
2. This uses `AssetKinds.ofType(type).icon` to retrieve the icon class name.
3. The icon class name is returned, defaulting to the 'raw' icon.

## Changing it
### Changing the default asset type for a new extension
1. Modify the logic within `AssetKinds.ofExtension` in [editor/assets/explorer/asset-kinds.md](/editor/assets/explorer/asset-kinds.md) to recognize the new extension.
2. Ensure the new type is correctly registered in the asset kind definitions.
3. Update any necessary labels or icons in the localization configuration used by `tr`.

## Contracts & pitfalls
- `AssetTypes.ofName` relies entirely on `AssetPaths.extension` correctly parsing the file name.
- `AssetTypes.label` and `AssetTypes.icon` rely on `AssetKinds.ofType(type)` successfully finding a definition for the provided `type` string; if the type is unknown, it defaults to 'raw' behavior.

## Configuration
No configuration.
