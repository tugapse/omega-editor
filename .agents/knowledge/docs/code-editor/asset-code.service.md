# AssetCodeService (`src/code-editor/asset-code.service.ts`)

This service manages user scripts and the compiled code bundle for a project by interacting with the project's asset API.

## Look here to
- How do I load all user scripts for a specific `projectId`?
- Where is the logic to ensure `Scripts/main.ts` exists when loading the workspace?
- How do I save or update the content of an existing user script?
- What is the process for publishing the final compiled bundle as `Build/scripts.js`?
- How can I retrieve the asset ID for the compiled bundle (`Build/scripts.js`)?
- How do I fetch the engine's single-file typings (`omega-game-engine.d.ts`)?

## Not here
- The structure and definition of a script file: defined by the `ScriptFile` interface.
- The implementation details of asset listing or content retrieval: handled by `AssetService` ([app/api/services/asset.service.md](/app/api/services/asset.service.md)).
- The template used for creating new scripts: defined in `./script-templates`.
- The URL construction for assets: handled by `appUrl` ([app/app-url.ts](/app/app-url.md)).

## How it works
### Loading the Workspace
1. `loadWorkspace(projectId)` calls `this.assets.listAssets(projectId)` to get all assets.
2. Assets are filtered using `isScriptAsset` to select only script assets.
3. `Promise.all` concurrently maps script assets to fetch their content using `this.assets.getTextAssetContent(projectId, asset.id)`.
4. After fetching, it checks if any returned file path matches `ENTRY_SCRIPT`.
5. If `ENTRY_SCRIPT` is missing, `createScript` is called to generate and add the default script.
6. The resulting array of `ScriptFile` objects is returned.

### Publishing the Bundle
1. `publishBundle(projectId, code)` calls the private `upload` method.
2. `upload` constructs a `File` object from the provided `code` content.
3. It then calls `this.assets.uploadAsset` targeting the `BUNDLE_PATH` (`Build/scripts.js`).

### Finding the Bundle Asset ID
1. `findBundleAssetId(projectId)` calls `this.assets.listAssets(projectId)` to get all assets.
2. It searches the returned assets for one whose `virtualPath` matches `BUNDLE_PATH`.
3. The asset ID is returned, or `null` if no matching asset is found.

## Changing it
### Modifying Script Loading Logic
1. Adjust the filtering logic within `loadWorkspace` if script identification needs to change (e.g., changing reliance on `isScriptAsset`).
2. If the default entry script name changes, update the `ENTRY_SCRIPT` constant in `./script-workspace`.
3. Ensure `scriptTemplate` in `./script-templates` provides the correct default content structure.

### Changing Bundle Publication Target
1. Update the `BUNDLE_PATH` constant in `./script-workspace` to point to a new target location.
2. If the content type changes, update the MIME type passed to `upload` within `publishBundle` or the `upload` helper.

## Contracts & pitfalls
- `loadWorkspace` assumes `this.assets.listAssets` returns an object containing an `assets` array.
- `saveScript` requires the input `ScriptFile` object to have a valid `assetId` corresponding to an existing asset.
- `publishBundle` overwrites any existing asset at `BUNDLE_PATH` if it exists, as `upload` replaces content for existing paths.
- The `upload` helper relies on `virtualPath` structure to correctly derive the folder and file name for the underlying asset service call.

## Configuration
No configuration.
