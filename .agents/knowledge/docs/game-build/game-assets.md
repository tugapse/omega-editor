# GameAssets (`src/game-build/game-assets.ts`)

This file provides utility functions and types for processing and classifying game assets derived from build responses.

## Look here to
- Determine if a specific asset is marked as editor-only content.
- Convert a list of raw build assets into the structured `GameScene` format.
- Extract the file extension from a given asset path string.
- Check if an asset's type is specifically a scene.
- Get the path of an asset, stripping any leading slashes.

## Not here
- The definition of an `AssetResponse` structure: found in [app/api/models/omega-api.models.md](/app/api/models/omega-api.models.md).
- The definition of `GameScene` structure: found in ./game-format.md.

## How it works
### Processing asset paths
1. Call `GameAssets.path(asset)` to remove leading slashes from `asset.virtualPath`.
2. Call `GameAssets.extension(path)` to extract the file extension from the resulting path.
3. Call `GameAssets.isEditorOnly(asset)` to check if the extension is in `SOURCE_EXTENSIONS` or if the path starts with "Build/" or "Scripts/".
4. Call `GameAssets.isScene(asset)` to check if `asset.assetType` equals 'scene'.
5. Call `GameAssets.scenes(scenes)`:
    a. Map input scenes to an intermediate structure, deriving `path` (by removing `.scene` extension) and `name` (the final segment of the path).
    b. Count occurrences of each `name` using a `Map`.
    c. Map the intermediate structure again, setting the final `name` to the full path (after stripping "Scenes/") if the count for that name is greater than 1, otherwise using the derived name.

## Changing it
### Modifying editor-only file types
1. Update the `SOURCE_EXTENSIONS` Set in `src/game-build/game-assets.ts` to include new file extensions.
2. If the logic for path prefix checking needs adjustment, modify the regex `/^(Build|Scripts)\//` within `GameAssets.isEditorOnly`.

### Changing scene naming conventions
1. Adjust the logic within `GameAssets.scenes` to alter how the final `name` is determined when multiple scenes share the same base name.

## Contracts & pitfalls
- `GameAssets.path`: Assumes `asset.virtualPath` is a string; removes only leading slashes.
- `GameAssets.extension`: Returns an empty string if no extension matching the pattern is found.
- `GameAssets.scenes`: If multiple scenes share a name, the resulting `name` will be the full path relative to the root, not the simple file name.
- `SOURCE_EXTENSIONS`: This set defines which extensions are considered editor-only and is hardcoded in this file.

## Configuration
No configuration.
