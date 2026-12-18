# AssetRefs (`src/game-build/asset-refs.ts`)

This file provides static utility methods for parsing and cleaning asset references and editor-specific metadata from text content.

## Look here to
- How to extract all unique asset IDs from a string of text.
- How to remove editor-specific keys like `editorView` or `source` from JSON content.
- What the regular expression `ASSET_REF` matches for asset IDs.

## Not here
- The definition or usage of specific asset IDs; these are external identifiers.
- The full context of how the resulting stripped JSON is used in the build process.

## How it works
### Extracting Asset IDs
1. `AssetRefs.of(text)` iterates over all matches of `ASSET_REF` found in the input `text`.
2. Each matched ID is added to a `Set` to ensure uniqueness.
3. The function returns an array containing the unique, lowercased asset IDs.

### Stripping Editor Data
1. `AssetRefs.stripEditorData(text)` attempts to parse the input `text` as JSON.
2. If parsing fails, the original `text` is returned immediately.
3. If parsing succeeds and the data is an object (not null, not an array), the code checks for and deletes the `editorView` key.
4. If the object's `type` is 'Prefab', the `source` key is also deleted.
5. The modified object is returned as a JSON string.

## Changing it
### Modifying Asset ID Extraction Logic
1. Update the `ASSET_REF` regular expression if the expected format of asset IDs changes.
2. Adjust the logic within `AssetRefs.of` if the requirement changes from returning unique IDs to returning all occurrences.

### Altering Editor Data Stripping Rules
1. Modify the conditions within `AssetRefs.stripEditorData` to target new keys for removal (e.g., add `delete json['newKey']`).
2. Update the conditional check for `type === 'Prefab'` if other types require special stripping logic.

## Contracts & pitfalls
- `AssetRefs.of` returns only unique asset IDs, regardless of how many times they appear in the input text.
- `AssetRefs.stripEditorData` only modifies content that successfully parses as a JSON object; non-JSON strings are returned untouched.
- The stripping logic specifically targets `editorView` and `source` keys based on the object's structure.

## Configuration
No configuration.
