# GameFormat (`src/game-build/game-format.ts`)

This file defines the structure and constants for the exported game format (`omega-game`), including the `GameManifest` structure used to describe the game's contents.

## Look here to
- What is the expected structure of the `game.json` manifest file?
- How do I extract the asset ID from an `asset://` URI?
- How does the system validate that a loaded game manifest is compatible?
- Where are the constants defining the game format name and directory structure?

## Not here
- The specific implementation details of reading sound settings are in [runtime/sound-settings-reader.md](/runtime/sound-settings-reader.md).
- The actual loading of scenes using an ID is handled elsewhere, referenced by `GameScene.id`.

## How it works
### Parsing the Manifest
1. Input `value` is passed to `GameFormat.parseManifest`.
2. The function checks if `value` is a `GameManifest` and verifies that `format` equals `GAME_FORMAT` and that `scenes` and `assets` exist. If not, an Error is thrown.
3. It checks if `m.version` is greater than `GAME_FORMAT_VERSION`. If so, an Error is thrown.
4. If all checks pass, the validated `GameManifest` is returned.

### Extracting Asset ID
1. An input `uri` string is passed to `GameFormat.assetId`.
2. The regular expression `ASSET_URI` attempts to match the URI.
3. If a match is found, the captured group (the 36-character hex ID) is returned in lowercase; otherwise, `null` is returned.

## Changing it
### Updating the Game Format Version
1. Change the `GAME_FORMAT_VERSION` constant in this file.
2. Ensure that any consuming player logic is updated to handle the new version if necessary.

### Modifying Manifest Structure
1. Update the `GameManifest` interface definition.
2. If a new field is added, ensure that `GameFormat.parseManifest` is updated to validate its presence or type.

## Contracts & pitfalls
- The `GameManifest` must contain `format` equal to `GAME_FORMAT` and must have non-null `scenes` (as an array) and `assets` (as an object).
- The game version (`m.version`) must not exceed the current `GAME_FORMAT_VERSION` defined here.
- File paths within `game.json` are relative to `game.json` itself.
- The `asset://` URI regex is case-insensitive for the prefix but the extracted ID is forced to lowercase.

## Configuration
No configuration.
