# ReliefRecipeFilesService (`src/editor/terrain/inspector/relief-recipe/relief-recipe-files.service.ts`)

This service manages the reading and writing of relief recipe files and their associated binary data using the project's asset API.

## Look here to
- How do I list all existing relief recipe files for a project?
- How can I load a specific relief recipe file, including its associated painted maps?
- What is the correct procedure for saving a new or existing relief recipe?
- Where is the logic for determining the correct folder path for a relief asset?

## Not here
- The structure of the `ReliefRecipe` itself: defined in [editor/terrain/relief/layers/layer-types.md](/editor/terrain/relief/layers/layer-types.md).
- The internal mechanism of reading the JSON content from a text asset: handled by [editor/assets/documents/editor-document.ts](/editor/assets/documents/editor-document.md).
- The logic for unpacking binary data from a blob pack: handled by [editor/assets/documents/blob-pack.ts](/editor/assets/documents/blob-pack.md).

## How it works
### Listing Relief Files
1. Call `this.api.listAssets(projectId)` to get all assets for the project.
2. Filter the returned assets to include only those where `assetType` is 'relief' or `virtualPath` ends with '.relief' (case-insensitive).
3. Map the filtered assets to `RecipeFile` objects containing `id` and `path`.
4. Sort the resulting list by `path` using `localeCompare`.

### Loading a Recipe
1. Call `this.api.getTextAssetContent(projectId, file.id)` to retrieve the recipe file content as text.
2. Use `RecipeDocument.read(text)` to parse the text into `recipe` and `blobs`.
3. If `blobs` exist:
    a. Construct the expected binary file path using `AssetPaths.join` and `AssetPaths.parent`.
    b. Call `this.api.listAssets(projectId)` to find the binary asset (`bin`) matching the constructed path.
    c. If `bin` is found, retrieve its raw content using `this.api.getRawAssetContent`.
    d. Unpack the binary data using `BlobPack.unpack` with the retrieved buffer and `blobs`.
4. Return the `LoadedRecipe` containing the parsed `recipe`, `arrays`, and `file`.

### Saving a Recipe
1. Determine if a target file (`RecipeFile`) is provided; if not, proceed to create a new file.
2. If creating a new file:
    a. Determine the name (e.g., "Valley.relief") and the required folder using `AssetKinds.ofType('relief').folder`.
    b. Call `this.api.uploadAsset` to create a placeholder asset, receiving a `created` asset object.
    c. Set the `file` object using the `created.id` and `created.virtualPath`.
3. Use `RecipeDocument.write(recipe, arrays, RecipeDocument.binName(fileName))` to generate the text content and binary bytes.
4. Update the text content of the file using `this.api.updateRawAssetContent`.
5. If binary bytes exist:
    a. Determine the parent folder of the file path.
    b. Call `this.api.uploadAsset` to upload the binary data, using 'replace' mode.
6. Call `this.explorer.refresh()` to update the asset explorer view.
7. Return the final `RecipeFile`.

## Changing it
### Implementing a new asset type for recipes
1. Update the logic in `list` to include filtering for the new asset type if it has a specific `assetType`.
2. Update `AssetKinds.ofType('relief')` in [editor/assets/explorer/asset-kinds.ts](/editor/assets/explorer/asset-kinds.md) to register the new type and its folder.
3. Update `RecipeDocument.write` or related logic if the new type requires different serialization/deserialization.

### Changing how new recipe names are generated on save
1. Modify the logic in `save` where `target` is a string to alter how the initial name is derived (e.g., changing `(target as string).trim() || 'Relief'` to a different default).
2. Ensure the API call to `this.api.uploadAsset` correctly uses the new naming convention.

## Contracts & pitfalls
- The `load` method assumes that if `blobs` are present in the recipe document, a corresponding binary asset exists in the project's asset list matching the calculated path. Failure to find it results in no arrays being loaded.
- The `save` method relies on `AssetKinds.ofType('relief').folder` to correctly determine the target directory for new assets; if this is empty or incorrect, assets may be placed in the root or fail.
- The `save` method uses `void this.explorer.refresh()`; this implies that the UI state relies on this asynchronous call completing, which should be noted if synchronous behavior is required.

## Configuration
No configuration.
