# VisualScriptFilesService (`src/editor/visual-script/files/visual-script-files.service.ts`)

This service manages the lifecycle of `.vscript` assets, including reading, writing, compiling them into TypeScript, and handling debug script synchronization.

## Look here to
- How to load the graph data from a specific `.vscript` file given its ID and project.
- Where to create a new `.vscript` file within a project structure.
- How to update the content of an existing `.vscript` file with a new `VisualScriptGraph`.
- What the process is for generating a standalone `.ts` script from a `.vscript` file.
- How to trigger the compilation of all `.vscript` assets into TypeScript for build services.
- How to manage the debug TypeScript files in the `Build/vscript-debug/` directory based on the `enabled` flag.

## Not here
- The definition of the `VisualScriptGraph` structure itself (see `../model/vs-types`).
- The logic for compiling the graph into code (see `../compiler/vs-compiler`).
- The definition of asset types (see [editor/assets/explorer/asset-kinds.ts](/editor/assets/explorer/asset-kinds.md)).
- The underlying asset interaction methods (see [app/api/services/asset.service.ts](/app/api/services/asset.service.md)).

## How it works
### Loading a VisualScript File
1. Call `load(projectId, file)`: Checks for `AssetService` availability.
2. Retrieves text content using `this.api.getTextAssetContent(projectId, file.id)` via `firstValueFrom`.
3. Parses the content into a graph using `VisualScriptDocumentFile.read()`.

### Creating a New VisualScript File
1. Call `create(projectId, folder, name)`: Checks for `AssetService` availability.
2. Determines the target folder using `AssetKinds.ofType('vscript').folder` or the provided `folder`.
3. Generates a default graph using `defaultVisualScript(className)`, where `className` is derived from the name.
4. Writes the default graph to a `File` object.
5. Uploads the asset using `this.api.uploadAsset(projectId, file, where ? `${where}/` : '', 'text', 'rename')`.

### Saving an Existing VisualScript File
1. Call `save(projectId, file, graph)`: Checks for `AssetService` availability.
2. Updates the asset content using `this.api.updateRawAssetContent(projectId, file.id, { text: VisualScriptDocumentFile.write(graph) })`.

### Converting to Standalone Script
1. Call `convertToScript(projectId, file, code)`: Checks for `AssetService` availability.
2. Determines the parent folder using `AssetPaths.parent(file.path)`.
3. Generates a new file name by replacing `.vscript` with `.ts`.
4. Uploads the provided `code` as a new asset using `this.api.uploadAsset(projectId, new File([code], tsName, { type: 'text/plain' }), folder ? `${folder}/` : '', 'code', 'rename')`.

### Reading All Compiled Scripts
1. Call `readCompiledScripts(projectId)`: Checks for `AssetService` availability; returns `[]` if missing.
2. Lists all assets using `api.listAssets(projectId)` and filters for assets ending in `.vscript`.
3. For each `.vscript` asset:
    a. Reads its text content via `api.getTextAssetContent`.
    b. Reads the graph using `VisualScriptDocumentFile.read()`.
    c. Compiles the graph using `compileVisualScript(graph, VisualScriptFilesService.defaultClassName(asset.virtualPath))`.
    d. Maps the result to a `CompiledVisualScript` object.
4. Returns all compiled scripts wrapped in `Promise.all`.

### Syncing Debug Scripts
1. Call `syncDebugScripts(projectId, scripts, enabled)`: Checks for `AssetService` availability.
2. Lists existing assets and filters those starting with `VSCRIPT_DEBUG_DIR`.
3. If `enabled` is false: Deletes all existing debug assets.
4. If `enabled` is true:
    a. Iterates through input `scripts`.
    b. For each script with code, constructs the target path in `VSCRIPT_DEBUG_DIR`.
    c. Uploads/replaces the debug file using `api.uploadAsset` with a header comment.
    d. Identifies stale assets (existing but not in the `wanted` set) and deletes them.

### Cleaning Debug Scripts
1. Call `cleanDebugScripts(projectId)`: Calls `syncDebugScripts(projectId, [], false)` to force deletion of debug files.

## Changing it
### Changing the Debug Directory Path
1. Modify the constant `VSCRIPT_DEBUG_DIR` in this file to the desired path.
2. No other files need modification as this constant is used internally by `syncDebugScripts` and `cleanDebugScripts`.

### Altering the Default Class Naming Convention
1. Modify the `defaultClassName` static method to implement a different transformation logic.
2. Ensure that any downstream consumers relying on the resulting `.ts` path structure are updated if the transformation changes the expected format.

### Changing Asset Service Dependency Handling
1. Modify the initial check in methods like `load` or `create` to handle the absence of `AssetService` differently (e.g., throw a custom error instead of `new Error('AssetService is not available.')`).
2. This change requires no other file modification unless the error handling mechanism itself is centralized elsewhere.

## Contracts & pitfalls
- The `AssetService` must be available for all write/read operations; failure to inject it results in an immediate error throw.
- `readCompiledScripts` relies on `api.listAssets` returning a structure containing `virtualPath` and `id` for filtering.
- `syncDebugScripts` assumes that the path manipulation using `VSCRIPT_DEBUG_DIR` correctly maps to the asset structure expected by the build system.
- The `convertToScript` method assumes the provided `code` string is valid TypeScript content.

## Configuration
No configuration.
