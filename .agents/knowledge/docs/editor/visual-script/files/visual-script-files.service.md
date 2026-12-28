# VisualScriptFilesService (`editor/visual-script/files/visual-script-files.service.ts`)

This service manages the lifecycle of `.vscript` assets, handling reading, writing, compilation into TypeScript, and synchronization of debug output files within a project.

## Look here to
- How to read the content of a specific `.vscript` file given its ID and project.
- How to create a new `.vscript` file within a project structure.
- Where to find the logic for compiling all `.vscript` assets into TypeScript code for bundling.
- How to synchronize or clean up the debug TypeScript files in the `Build/vscript-debug/` directory.
- How to convert an existing `.vscript` file into a standalone `.ts` script asset.

## Not here
- The definition of asset types or kinds: see [editor/assets/explorer/asset-kinds.md](/editor/assets/explorer/asset-kinds.md).
- The logic for path manipulation and class name derivation: see [code-editor/script-paths.md](/code-editor/script-paths.md).
- The core API for interacting with project assets: see [app/api/services/asset.service.md](/app/api/services/asset.service.md).
- The specific structure of the visual script document: see [editor/visual-script/files/visual-script-files.service.ts](/editor/visual-script/files/visual-script-files.service.md) (via `VisualScriptDocumentFile`).

## How it works
### Loading a single visual script
1. Call `load(projectId, file)`: Checks if `AssetService` is available.
2. Retrieves the raw text content for the asset ID using `this.api.getTextAssetContent(projectId, file.id)`.
3. Awaits the result using `firstValueFrom`.
4. Parses the raw text into a `VisualScriptGraph` using `VisualScriptDocumentFile.read()`.

### Creating a new visual script
1. Call `create(projectId, folder, name)`: Checks if `AssetService` is available.
2. Determines the target folder, defaulting based on `AssetKinds.ofType('vscript').folder`.
3. Generates a default visual script structure using `defaultVisualScript(className)`, where `className` is derived from the name via `ScriptPaths.className()`.
4. Creates a `File` object with the default content.
5. Uploads the asset using `this.api.uploadAsset()`, specifying the type as 'text' and 'rename'.
6. Returns the resulting asset ID and path.

### Saving an existing visual script
1. Call `save(projectId, file, graph)`: Checks if `AssetService` is available.
2. Writes the provided `VisualScriptGraph` to text using `VisualScriptDocumentFile.write(graph)`.
3. Updates the asset content using `this.api.updateRawAssetContent()`.

### Reading all compiled scripts
1. Call `readCompiledScripts(projectId)`: Checks if `AssetService` is available; returns `[]` if not.
2. Lists all assets in the project using `api.listAssets(projectId)` and waits for the result.
3. Filters the assets to include only those matching `/\.vscript$/i`.
4. For each matching asset, it retrieves the text content via `api.getTextAssetContent()`.
5. Parses the text into a `VisualScriptGraph` using `VisualScriptDocumentFile.read()`.
6. Compiles the graph into TypeScript using `compileVisualScript()`, deriving the class name using `VisualScriptFilesService.defaultClassName()`.
7. Maps the result to a `CompiledVisualScript` object, using `VisualScriptFilesService.virtualScriptPath()` for the output path.
8. Returns all compiled scripts after awaiting `Promise.all`.

### Syncing debug scripts
1. Call `syncDebugScripts(projectId, scripts, enabled)`: Checks if `AssetService` is available.
2. Lists all assets and filters for existing debug assets starting with `VSCRIPT_DEBUG_DIR`.
3. If `enabled` is false: Deletes all existing debug assets if any are found.
4. If `enabled` is true:
    a. Iterates through the provided `scripts`.
    b. For each script with code, it constructs the target path under `VSCRIPT_DEBUG_DIR`.
    c. Creates a `File` object containing a header and the compiled code.
    d. Uploads/replaces the asset using `api.uploadAsset()`.
    e. Identifies any existing assets that are not in the `wanted` set and deletes them as stale.

## Changing it
### Modifying the debug directory path
1. Change the value of `VSCRIPT_DEBUG_DIR` constant.
2. If the path change affects how other services reference debug files, update those references in the relevant service files.

### Changing the default class naming convention
1. Modify the logic within `VisualScriptFilesService.defaultClassName(virtualPath)`.
2. Ensure that `ScriptPaths.className` in [code-editor/script-paths.ts](/code-editor/script-paths.md) can handle the new naming scheme if it relies on internal logic.

### Altering asset creation defaults
1. Modify the logic inside `VisualScriptFilesService.create()` to change the default folder (`where`) or the default content structure provided by `defaultVisualScript()`.
2. If the default content structure needs modification, update `defaultVisualScript` in [editor/visual-script/files/visual-script-files.service.ts](/editor/visual-script/files/visual-script-files.service.ts).

## Contracts & pitfalls
- The service relies on `AssetService` being available; operations will throw an error if `this.api` is null.
- `readCompiledScripts` returns `[]` immediately if `AssetService` is not available, rather than throwing an error.
- `syncDebugScripts` relies on `AssetPaths.parent()` correctly resolving the directory structure for file uploads.
- The `CompiledVisualScript.code` being `null` indicates a compiler failure, and `syncDebugScripts` skips writing debug files for such scripts.

## Configuration
No configuration.
