# AssetKinds (`src/editor/assets/explorer/asset-kinds.ts`)

This file defines the static catalog of all known project file types (AssetKind), their associated extensions, icons, and how they should be handled by the editor explorer.

## Look here to
- determine the correct `AssetOpenAction` for a specific file extension
- find the definition for a new file type to be added to the explorer
- check which asset types are considered `editorOnly`
- see the default folder structure for different asset kinds
- find the fallback `AssetKind` used when a type or extension is unknown

## Not here
- The specific icon names used (they are referenced by string in `AssetKind.icon`)
- The actual content structure of an asset (e.g., `AssetDocumentFormat` details)
- How the API maps types (the API side mapping is referenced by `AssetKind.type`)

## How it works
### Asset Kind Lookup
1. The `ASSET_KINDS` array holds all defined file types, including specific properties like `extensions`, `icon`, and `open`.
2. The `FOLDER_KIND` defines a special 'folder' type used for navigation.
3. The code pre-calculates two lookup maps: `BY_TYPE` (mapping type string to `AssetKind`) and `BY_EXTENSION` (mapping extension string to `AssetKind`).
4. The `AssetKinds.ofType(type)` static method retrieves the `AssetKind` using `BY_TYPE`, falling back to the 'raw' kind if the type is not found.
5. The `AssetKinds.ofExtension(extension)` static method retrieves the `AssetKind` using `BY_EXTENSION`, falling back to the 'raw' kind if the extension is not found.

## Changing it
### Adding a new file type
1. Define a new object conforming to `AssetKind` (e.g., for a new extension like `.newext`).
2. Add this new object to the `ASSET_KINDS` array.
3. If the new type needs to be referenced by the API, ensure the corresponding type exists in the API layer (as noted in the file's header).
4. If the new type should be searchable by extension, ensure its extensions are listed in the object.

### Modifying default folder structure
1. Locate the existing `AssetKind` entry corresponding to the file type you wish to modify.
2. Change the value of the `folder` property on that entry.

## Contracts & pitfalls
- The `ASSET_KINDS` array must contain all known types; the fallback 'raw' kind is used for anything missing.
- `extensions` must contain lowercase extensions without the dot.
- `AssetDocumentFormat` versions must be updated if the structure of a document type changes.
- The `type` string used in `AssetKind` must correspond to the type expected by the external API.

## Configuration
No configuration.
