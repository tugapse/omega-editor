# GameFormat (`src/game-build/game-format.ts`)

This file defines the structure and constants for the exported game format (`omega-game`), providing utilities to parse the `game.json` manifest read by the player engine.

## Look here to
- What is the expected structure of the `game.json` file for an Omega game?
- How do I extract the asset ID from an `asset://<id>` URI?
- Where are the constants defining the game format name and version located?
- How does `GameFormat.parseManifest` validate a loaded manifest?

## Not here
- Details on how `SoundSettings` are read: see [runtime/sound-settings-reader.md](/runtime/sound-settings-reader.md).
- Details on `ProjectSettings` structure: see [runtime/project-settings.md](/runtime/project-settings.md).
- The actual content of the game assets or scripts: these are referenced by paths in the manifest.

## How it works
### Parsing the Game Manifest
1. Input `value` (unknown) is cast to `GameManifest | null`.
2. Validation checks if `m?.format` equals `GAME_FORMAT`, if `m.scenes` is an array, and if `m.assets` exists. If not, an error is thrown.
3. Validation checks if `m.version` is greater than `GAME_FORMAT_VERSION`. If so, an error is thrown.
4. If all checks pass, the validated `GameManifest` is returned.

### Extracting Asset ID
1. The `assetId` static method executes the regular expression `ASSET_URI` against the input `uri`.
2. If a match is found, the captured group (the ID) is returned in lowercase; otherwise, `null` is returned.

## Changing it
### Updating the Game Format Version
1. Change the `GAME_FORMAT_VERSION` constant in `src/game-build/game-format.ts`.
2. Ensure any consuming player logic is prepared to handle the new version number.

### Modifying Manifest Structure
1. Update the `GameManifest` interface in `src/game-build/game-format.ts` to include new fields.
2. Update the validation logic within `GameFormat.parseManifest` to correctly handle the new field's presence or type.

## Contracts & pitfalls
- `game.json` must contain `format` equal to `GAME_FORMAT`, an array for `scenes`, and an `assets` record.
- The manifest version (`m.version`) must not exceed `GAME_FORMAT_VERSION`.
- Asset IDs must conform to the pattern `asset://<36-character hex string>`.
- The file structure expects `game/` to contain `game.json`, `scripts.js`, and `assets/`.

## Configuration
No configuration.
