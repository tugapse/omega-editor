# GameAssets (`src/game-build/game-assets.ts`)

This file provides utility functions and types for classifying and manipulating asset metadata derived from project files during the game build process.

## Look here to
- determine if a specific asset should be included in the final game build
- check if an asset is designated as a scene file
- convert a list of build assets into the structure required by `GameScene`
- find out which file extensions are considered source files for the editor

## Not here
- The definition of `AssetResponse` or its fields: found in [app/api/models/omega-api.models.md](/app/api/models/omega-api.models.md).
- The definition of `GameScene`: found in ./game-format.md.

## How it works
### Asset Path Extraction
1. Call `GameAssets.path(asset)` to remove leading slashes from the asset's `virtualPath`.
### Asset Extension Identification
1. Call `GameAssets.extension(path)` using a regex match on the path to extract the file extension without the dot, converted to lowercase.
### Editor-Only File Check
1. Call `GameAssets.isEditorOnly(asset)`: It checks if the asset's extension is in `SOURCE_EXTENSIONS` or if the `virtualPath` starts with "Build/" or "Scripts/".
### Scene File Check
1. Call `GameAssets.isScene(asset)`: It checks if the asset's `assetType` is exactly 'scene'.
### Scene List Generation
1. Call `GameAssets.scenes(scenes)`: It maps each scene asset to an intermediate structure, then counts occurrences of scene names. Finally, it maps back, assigning the full path (stripped of "Scenes/") as the name if the scene name is duplicated across different folders.

## Changing it
### Modifying Editor-Only File Types
1. Update the `SOURCE_EXTENSIONS` Set in `src/game-build/game-assets.ts` to include new file extensions.
### Altering Scene Naming Logic
1. Modify the logic within `GameAssets.scenes` in `src/game-build/game-assets.ts` to change how duplicate scene names are resolved (e.g., always use the simple name instead of the path).

## Contracts & pitfalls
- `GameAssets.path` assumes `virtualPath` exists on the asset input.
- `GameAssets.extension` returns an empty string if no extension is found.
- `GameAssets.scenes` relies on the structure of `BuildAsset` and assumes scene IDs and paths are valid for scene construction.

## Configuration
No configuration.
