# asset-kinds.spec.ts (`src/editor/assets/explorer/asset-kinds.spec.ts`)

This file contains unit tests verifying the behavior and contracts of asset kinds, types, and paths within the editor asset system.

## Look here to
- verify that each file extension maps to exactly one asset kind
- confirm the fallback behavior for unknown asset types or extensions
- check the specific configurations for 'relief' and 'prop' asset kinds
- validate how asset paths are determined for different file types like audio

## Not here
- The definition of `ASSET_KINDS` or `AssetKinds` itself (see [editor/assets/explorer/asset-kinds.md](/editor/assets/explorer/asset-kinds.md)).
- The definition of `AssetTypes` or `AssetPaths` (see [editor/assets/explorer/asset-types.md](/editor/assets/explorer/asset-types.md) and [editor/assets/explorer/asset-paths.md](/editor/assets/explorer/asset-paths.md)).

## How it works
### Running Asset Kind Validation
1. Iterate over every `kind` in `ASSET_KINDS`.
2. For each `kind`, iterate over its `extensions`.
3. Check that no extension has been seen before using the `seen` Map; if present, the test fails (ensuring one kind per extension).
4. Record the extension and its corresponding `kind.type` in the `seen` Map.
5. Verify that all extensions are lowercase.

### Testing Fallback Behavior
1. Call `AssetKinds.ofType('nope')` and assert the resulting type is 'raw'.
2. Call `AssetKinds.ofExtension('xyz')` and assert the resulting type is 'raw'.
3. Call `AssetTypes.ofName('notes')` and assert the resulting type is 'raw'.

### Testing Specific Asset Configurations (Relief/Prop)
1. Use `AssetKinds.ofExtension('relief')` and assert its type is 'relief', `editorOnly` is true, and its document ID is 'omega.relief'.
2. Use `AssetKinds.ofExtension('prop')` and assert its type is 'prop', `editorOnly` is true, and its document ID is 'omega.prop'.
3. Verify path generation using `AssetPaths.uploadFolder` for specific examples like 'Valley.relief' mapping to 'Terrain'.

## Changing it
### Modifying Asset Kind Definitions
1. Update the definitions within `ASSET_KINDS` in [editor/assets/explorer/asset-kinds.md](/editor/assets/explorer/asset-kinds.md).
2. Update the corresponding tests in this file to reflect the new expected behavior for the asset kind.

## Contracts & pitfalls
- Extensions must be unique across all defined asset kinds.
- All extensions must be lowercase.
- The system relies on `AssetKinds.ofType` and `AssetKinds.ofExtension` returning 'raw' for unknown inputs.
- The baked file for props (`.prop.bin`) is explicitly expected to be treated as 'raw' by `AssetTypes.ofName`.

## Configuration
No configuration.
