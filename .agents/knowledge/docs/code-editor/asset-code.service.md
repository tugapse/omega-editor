# AssetCodeService (`src/code-editor/asset-code.service.ts`)

This service manages user-defined script assets within a project context, providing methods to load, save, and manage these text assets via the underlying asset management API.

## Look here to
- Load all project scripts, ensuring the `ENTRY_SCRIPT` exists if missing.
- Save or update the content of an existing script file in a project.
- Publish the compiled JavaScript bundle to the designated `BUNDLE_PATH`.
- Find the asset ID corresponding to the compiled bundle (`Build/scripts.js`).
- Read the engine typings file content.

## Not here
- The definition of what constitutes a script asset: handled by `ScriptPaths.isScript` in the asset listing.
- The actual API calls for asset interaction: handled by `AssetService` ([app/api/services/asset.service.md](/app/api/services/asset.service.md)).
- The structure of the API response models: defined in `AssetResponse` ([app/api/models/omega-api.models.md](/app/api/models/omega-api.models.md)).

## How it works
### Loading all scripts
1. `loadWorkspace(projectId)` calls `readScripts(projectId)` to fetch all existing scripts.
2. `readScripts(projectId)` calls `this.assets.listAssets(projectId)` to get all assets for the project.
3. It filters these assets using `ScriptPaths.isScript` to isolate script assets.
4. For each script asset, it calls `this.assets.getTextAssetContent(projectId, asset.id)` to retrieve the content, wrapping the call in `Promise.all`.
5. After retrieving all scripts, `loadWorkspace` checks if a script exists for `ENTRY_SCRIPT`. If not, it calls `createScript` to generate a default one using `ScriptTemplates.create('game', 'Game')`.
6. The final array of `ScriptFile` objects is returned.

### Saving a script
1. `saveScript(projectId, file, content)` calls `this.assets.updateRawAssetContent(projectId, file.assetId, { text: content })`.
2. Upon successful update, the local `file.content` property is updated to reflect the new content.

### Publishing the bundle
1. `publishBundle(projectId, code)` calls the internal `upload` helper.
2. `upload` constructs a `File` object from the `code` content and uses `this.assets.uploadAsset` to place it at `BUNDLE_PATH` with MIME type `application/javascript`.

## Changing it
### Modifying the default entry script content
1. Update the content string passed to `ScriptTemplates.create('game', 'Game')` within `loadWorkspace`.
2. If the template logic needs changing, modify `ScriptTemplates` ([./script-templates.md]).

### Changing the bundle output path or MIME type
1. Update the constant `BUNDLE_PATH` in `./script-paths.ts`.
2. Update the MIME type string passed to `upload` in `publishBundle` if the file type changes.

## Contracts & pitfalls
- `loadWorkspace` assumes that if `readScripts` returns no scripts, the default script creation logic will handle the missing `ENTRY_SCRIPT`.
- The `saveScript` method modifies the input `ScriptFile` object's `content` property locally after a successful API call.
- `upload` relies on `virtualPath` structure to correctly derive the folder and file name for `this.assets.uploadAsset`.
- `findBundleAssetId` returns `null` if no asset matches `BUNDLE_PATH`, which must be handled by callers.

## Configuration
No configuration.
