# AssetClosure (`src/game-build/asset-closure.ts`)

This file is responsible for recursively finding all necessary game assets, resolving text content from those assets, and tracking any assets referenced but not found during the build process.

## Look here to
- determine which files are required for a game build starting from specific roots.
- find out how to detect if a scene contains an active Camera entity.
- understand the process of collecting all referenced assets given a set of starting points.
- see how missing assets are tracked during the collection phase.

## Not here
- The definition of a `BuildAsset` or `GameAssets` structure ([./game-assets.md](./game-assets.md)).
- The logic for parsing script references ([./asset-refs.md](./asset-refs.md)).
- The specific implementation of reading a text file, which is passed in as a callback.

## How it works
### Collecting all required assets
1. Initialize maps (`byId`, `found`, `texts`) and a queue (`queue`) for tracking assets.
2. Populate the initial set of assets to check by calling `add` for all provided `roots` (with an empty `usedBy` string) and for assets referenced by compiled `scripts` (using 'Scripts/' as `usedBy`).
3. Iterate while the `queue` is not empty, dequeuing an `asset`.
4. If the asset's extension is not in `TEXT_EXTENSIONS`, skip processing it.
5. Call `onFile?` with the asset's virtual path.
6. Read the asset's content using the provided `read` function, stripping editor data via `AssetRefs.stripEditorData`.
7. Store the resulting text in the `texts` map.
8. For every ID found within the text content via `AssetRefs.of(text)`, call `add` to queue the referenced asset.
9. After the queue is empty, return an `AssetClosure` containing the found assets, the text map, and the list of missing assets.

### Checking for Camera in a scene
1. Parse the input `text` string as JSON.
2. Access the `objects` array within the parsed data.
3. Return true if any object has `className` equal to 'Camera' and `active` is not explicitly false.

## Changing it
### Modifying which file extensions are considered text assets
1. Change the `TEXT_EXTENSIONS` Set declaration in `src/game-build/asset-closure.ts`.
2. Ensure any new extension is compatible with how `AssetRefs.of` processes content.

### Altering how missing assets are recorded
1. Modify the logic within the `add` function inside `AssetClosure.collect` in `src/game-build/asset-closure.ts`.
2. Adjust the condition `!missing.some((m) => m.id === id && m.usedBy === usedBy)` if the uniqueness criteria for missing assets needs to change.

## Contracts & pitfalls
- The `read` function provided to `AssetClosure.collect` must return a Promise resolving to the asset's text content.
- `AssetRefs.of(text)` relies on the text content conforming to a structure that allows ID extraction.
- The `add` function ensures that an asset is only added to `found` if it is not marked as `asset.missing` and is not editor-only (`GameAssets.isEditorOnly(asset)`).
- The `hasCamera` method assumes the scene text is valid JSON containing an `objects` array.

## Configuration
No configuration.
