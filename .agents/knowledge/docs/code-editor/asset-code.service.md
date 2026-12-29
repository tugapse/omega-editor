# AssetCodeService (`src/code-editor/asset-code.service.ts`)

This service manages the loading, saving, and publishing of user-defined script assets and the compiled project bundle, acting as the interface between the editor and the underlying asset management API.

## Look here to
- How do I load all user scripts for a specific project ID?
- Where is the logic to ensure `Scripts/main.ts` exists when loading a workspace?
- How can I update the content of an existing script asset?
- What is the process for publishing the final compiled JavaScript bundle?
- How do I check if the compiled bundle is missing required package scripts?

## Not here
- The structure or definition of a script file: defined by the `ScriptFile` interface.
- The specific API calls for listing assets: handled by `AssetService` ([app/api/services/asset.service.md](/app/api/services/asset.service.md)).
- The definition of script paths: controlled by constants in `./script-paths`.
- The template used for creating new scripts: referenced via `ScriptTemplates` in `./script-templates`.

## How it works
### Loading a Workspace
1. Call `loadWorkspace(projectId)` to retrieve all scripts.
2. Execute `readScripts(projectId)`:
    a. Call `this.assets.listAssets(projectId)` to get all assets for the project.
    b. Filter these assets using `ScriptPaths.isScript` to isolate script assets.
    c. For each script asset, concurrently call `this.assets.getTextAssetContent(projectId, asset.id)` to fetch its content.
    d. Map the results into `ScriptFile` objects and return them.
3. After fetching files, check if any file path matches `ENTRY_SCRIPT`.
4. If `ENTRY_SCRIPT` is missing, call `createScript(projectId, ENTRY_SCRIPT, ScriptTemplates.create('game', 'Game'))` to generate a default entry script.
5. Return the complete array of `ScriptFile` objects.

### Publishing the Bundle
1. Call `publishBundle(projectId, code)` to save the compiled code.
2. This internally calls the private `upload` helper method.
3. The `upload` method constructs a `File` object from the `code` content, determines the folder and name from `BUNDLE_PATH`, and calls `this.assets.uploadAsset` to publish the bundle to `Build/scripts.js`.

## Changing it
### Modifying Script Loading Logic
1. Change the condition in `loadWorkspace` that checks for `ENTRY_SCRIPT` existence.
2. If changing the default template, update the call to `ScriptTemplates.create('game', 'Game')` within `loadWorkspace`.
3. Ensure the new template structure is available in `./script-templates`.

### Changing Bundle Publication Target
1. Modify `BUNDLE_PATH` in `./script-paths` to point to a different output location.
2. Update the MIME type passed to `upload` in `publishBundle` if the file type changes.

## Contracts & pitfalls
- The `loadWorkspace` method guarantees that `ENTRY_SCRIPT` will exist in the returned array if the project is valid.
- `readScripts` relies on `ScriptPaths.isScript` correctly identifying all relevant assets from `assets.listAssets`.
- `saveScript` requires the input `ScriptFile` to contain a valid `assetId` corresponding to an existing asset.
- `lacksPackages` relies on `ScriptRegistration.hasPackages` correctly parsing the content of the bundle asset ID.

## Configuration
No configuration.
