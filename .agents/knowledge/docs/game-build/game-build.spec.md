# game-build/game-build.spec.ts (`game-build/game-build.spec.ts`)

This file contains integration and unit tests for the game building pipeline, covering asset referencing, data closure, asset packaging, and format validation.

## Look here to
- verify how `AssetRefs.of` correctly parses various URI formats from text strings
- check the behavior of `AssetRefs.stripEditorData` when filtering editor-specific data from JSON
- see the flow of asset collection using `AssetClosure.collect` to find dependencies and missing assets
- understand how `GamePackager.manifest` generates the necessary manifest structure for a game build
- confirm the structure and parsing logic within `GameFormat` for validating a game package
- check the rules for scene naming when multiple scenes share the same base name

## Not here
- The definition of `BuildSettingsFile` structure: see `./build-settings-file`.
- The implementation details of asset types: see `./game-assets`.
- The core logic for zipping and packaging: see `./game-packager`.
- The specific URI generation logic: see the `id` and `uri` helper functions within this file.

## How it works
### Asset Reference Parsing
1. Input text string is passed to `AssetRefs.of()`.
2. The function parses the string to extract all valid asset URIs, handling various delimiters and escaping.
3. The resulting list of unique asset IDs is returned.

### Data Closure and Dependency Resolution
1. An initial set of asset IDs is provided to `AssetClosure.collect()`.
2. A custom `read` function (mapping asset IDs to their content strings) is supplied.
3. `AssetClosure` recursively traverses dependencies defined in the asset contents (`texts`).
4. It collects all reachable assets (`found.assets`) and identifies any requested assets that could not be found (`found.missing`).
5. The function returns the collected assets and the list of missing assets.

### Game Packaging Flow
1. A set of input `files` (containing `BuildAsset` definitions) is provided.
2. A manifest object (containing metadata like `name`, `gameVersion`, `startScene`) is created.
3. `GamePackager.manifest()` generates the manifest structure based on the input metadata and files.
4. A `GameZip` instance is initialized.
5. For each input file, its content is added to the zip archive using `zip.add()`, referencing the asset's generated path via `GamePackager.assetFile(f)`.
6. `zip.finish(manifest)` finalizes the archive, which is then converted to a byte array.
7. The resulting bytes are unzipped using `unzipSync()`.
8. The manifest is parsed from the resulting JSON entry using `GameFormat.parseManifest()`.

## Changing it
### Modifying Asset Collection Logic
1. Modify the `read` function passed to `AssetClosure.collect` to change how asset content is retrieved.
2. Ensure the `files` array passed to `AssetClosure.collect` contains all necessary `BuildAsset` definitions.
3. Verify that the expected output in `found.assets` and `found.missing` aligns with the new retrieval logic.

### Altering Game Manifest Generation
1. Modify the input object passed to `GamePackager.manifest()` to change metadata like `name` or `startScene`.
2. If changing asset inclusion/exclusion, update the `files` array passed to `GamePackager.manifest()`.
3. Verify that the resulting manifest structure is correct by inspecting the output of `GamePackager.manifest()`.

## Contracts & pitfalls
- `AssetRefs.stripEditorData` assumes that if the input is not valid JSON, it should be returned unmodified.
- `AssetClosure.collect` relies on the `read` function to accurately represent the content of assets referenced by ID.
- `GameFormat.parseManifest` strictly enforces the presence of `format: 'omega-game'` and checks `version` against player capabilities.
- `GamePackager.manifest` requires a valid `startScene` ID to produce a runnable game package.

## Configuration
No configuration.
