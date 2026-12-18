# BuildSettingsFile (`src/game-build/build-settings-file.ts`)

This file defines the structure and logic for reading and writing build-specific configuration settings for a project, stored in `Build/settings.json`.

## Look here to
- How do I read the `Build/settings.json` file and handle parsing errors?
- What is the structure of the `BuildSettings` interface?
- How are asset IDs converted to `asset://<id>` URIs when writing settings?
- Where is the default configuration (`DEFAULT_BUILD_SETTINGS`) defined?

## Not here
- Project version or start scene configuration: These are separate from the build settings managed here.
- Asset ID conversion logic: The `GameFormat.assetId` function is used within `BuildSettingsFile.ids`.

## How it works
### Reading Build Settings
1. The `BuildSettingsFile.read(text)` method attempts to parse the input `text` as JSON.
2. If parsing fails, it immediately returns `DEFAULT_BUILD_SETTINGS`.
3. If parsing succeeds, it extracts `excludedScenes`, `include`, and `background`.
4. `BuildSettingsFile.ids` is called on the arrays to convert any URIs back to asset IDs.
5. The `background` value is validated: it must be a string matching the `#rrggbb` format; otherwise, it defaults to `null`.
6. The resulting `BuildSettings` object is returned.

### Writing Build Settings
1. The `BuildSettingsFile.write(settings)` method takes a `BuildSettings` object.
2. It uses the internal `uris` helper to map all asset IDs in `excludedScenes` and `include` to `asset://<id>` URIs.
3. It serializes the structure (including the URIs and background) into a JSON string, formatted with 2 spaces indentation.

## Changing it
### Modifying Background Color Validation
1. Update the regex check within `BuildSettingsFile.read` to accept different color formats if necessary.
2. Ensure that if the new format is invalid, the fallback to `null` remains consistent with the desired behavior.

### Changing how asset IDs are stored/read
1. Modify the `BuildSettingsFile.ids` private method to handle new types of values that might appear in the JSON array instead of strings or arrays.
2. If the conversion logic changes, ensure `GameFormat.assetId` is updated or that the new conversion logic is implemented correctly.

## Contracts & pitfalls
- Input to `BuildSettingsFile.read`: If the input `text` is not valid JSON, the function always defaults to `DEFAULT_BUILD_SETTINGS`.
- `BuildSettings` contract: `excludedScenes` and `include` must contain asset IDs (or URIs that can be converted to them).
- `background` contract: When reading, it must strictly match the `#rrggbb` pattern to be accepted; otherwise, it is treated as `null`.
- `BuildSettingsFile.ids` contract: It filters out any value that cannot be successfully converted to an asset ID, returning an empty array if all elements are invalid.

## Configuration
No configuration.
