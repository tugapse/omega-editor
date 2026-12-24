# Versions (`src/app/versions.ts`)

This file exports a constant object containing the version numbers of the editor and the engine used to build the current application.

## Look here to
- Where can I find the current editor version being used?
- How is the engine version determined for this build?
- What is the structure of the exported version constants?

## Not here
- Logic for reading or parsing `package.json` files.
- Runtime behavior related to version checking or comparison.

## How it works
### Exporting Build Versions
1. The file imports `version` from `../../package.json` (aliased as `editorVersion`).
2. The file imports `version` from `omega-game-engine/package.json` (aliased as `engineVersion`).
3. It constructs and exports the `VERSIONS` constant object containing both versions.

## Changing it
### Updating the Editor Version
1. Modify the `version` field in `../../package.json`.
2. Rebuild the application to reflect the change in `VERSIONS`.

### Updating the Engine Version
1. Modify the `version` field in `omega-game-engine/package.json`.
2. Rebuild the application to reflect the change in `VERSIONS`.

## Contracts & pitfalls
- The `VERSIONS` object is a constant (`as const`) and should not be mutated at runtime.
- The correctness of the exported versions relies entirely on the integrity of the external `package.json` files.

## Configuration
No configuration.
