# ShaderGraphFilesService (`src/editor/shader-graph/files/shader-graph-files.service.ts`)

This service manages the reading, writing, and retrieval of `.shadergraph` files and their corresponding compiled `.shader.json` assets using the project's asset API.

## Look here to
- How to load a `ShaderGraph` from a specific `ShaderGraphFile` ID.
- How to create a new, default `.shadergraph` file within a specified folder.
- What steps are required to save a `ShaderGraph` and ensure its compiled version is also saved.
- How to retrieve the compiled version (`CompiledShaderGraph`) associated with a given graph path.
- How to list all image assets available in a project for use in texture properties.
- How to fetch the raw byte content (`Blob`) of an asset given its URI.

## Not here
- The structure or definition of a `ShaderGraph` or `ShaderGraphFile` (see `../model/graph-types` and `../document/shader-graph-document-file`).
- The implementation details of asset interaction (handled by `AssetService` ([app/api/services/asset.service.md])).
- The logic for determining asset types or path manipulation (see `editor/assets/explorer/asset-kinds.ts` and `editor/assets/explorer/asset-paths.ts`).

## How it works
### Loading a graph
1. Call `load(projectId, file)` with a `ShaderGraphFile`.
2. Use `this.api.getTextAssetContent` to fetch the raw content using `file.id`.
3. Convert the raw text content into a `ShaderGraph` using `ShaderGraphDocumentFile.read`.

### Creating a new graph
1. Determine the target folder using `AssetKinds.ofType('shadergraph').folder` if no folder is provided.
2. Instantiate a new file object using `ShaderGraphDocumentFile.write(defaultShaderGraph())`.
3. Upload the new file using `this.api.uploadAsset` with the determined path and asset kind 'shadergraph'.
4. Return the resulting `id` and `virtualPath` from the upload response.

### Saving a graph and compiled asset
1. Update the raw asset content for the graph file using `this.api.updateRawAssetContent` with the serialized `graph`.
2. If `compiled` data is provided:
    a. Determine the parent folder and the compiled file name using `AssetPaths.parent` and `ShaderGraphDocumentFile.compiledName`.
    b. Upload the compiled JSON data using `this.api.uploadAsset` with 'replace' mode.
    c. Construct the `asset://` URI using the written asset's ID.
3. Call `this.explorer.refresh()` regardless of whether compilation occurred.
4. Return the compiled URI or `null`.

### Retrieving compiled asset
1. Calculate the expected path for the compiled file using `AssetPaths.join` and `ShaderGraphDocumentFile.compiledName`.
2. List all assets in the project using `this.api.listAssets`.
3. Search the asset list for the matching `virtualPath`.
4. If found, fetch the text content using `this.api.getTextAssetContent` and parse it as `CompiledShaderGraph`.

### Fetching images
1. List all assets in the project using `this.api.listAssets`.
2. Filter the list to include only assets whose extension matches an 'image' type using `AssetKinds.ofExtension` and `AssetPaths.extension`.
3. Map the filtered assets to an array of `{ uri, name }`, sorted by name.

## Changing it
### Changing how a graph is loaded
1. Modify the `load` method to use a different content retrieval mechanism instead of `this.api.getTextAssetContent`.
2. Ensure the new retrieval mechanism returns a promise that resolves to the raw text content expected by `ShaderGraphDocumentFile.read`.

### Changing the default graph creation
1. Modify the `create` method to use a different function than `defaultShaderGraph()` when initializing the new file content.
2. If the default graph structure changes, update the logic within `ShaderGraphDocumentFile.write` or the `defaultShaderGraph` definition.

### Changing the save behavior (e.g., disabling compiled save)
1. In the `save` method, modify the conditional check for `if (compiled)` to control whether the compiled asset upload occurs.
2. If disabling the compiled save, ensure the return value logic correctly handles the `uri` being `null`.

## Contracts & pitfalls
- The `save` method relies on `ShaderGraphDocumentFile.compiledName(file.path.split('/').pop()!)` correctly generating the name for the compiled asset adjacent to the graph file.
- The `compiledOf` method assumes the compiled asset's virtual path can be reliably constructed by combining the parent path of the graph and the compiled name.
- The `save` method calls `this.explorer.refresh()` unconditionally, which may incur performance overhead if saving is frequent.
- The `blob` method requires the input `uri` to start with `ASSET_URI_PREFIX` for correct slicing before calling `this.api.getRawAssetContent`.

## Configuration
No configuration.
