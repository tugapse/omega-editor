# PropFilesService (`src/editor/props/creator/prop-files.service.ts`)

This service manages the reading, writing, and retrieval of project prop files (.prop) and their corresponding binary baked files (.prop.bin) using the underlying asset API.

## Look here to
- How to load the recipe content for a specific prop file given its ID?
- How to programmatically create a new prop file within a specific category?
- What is the correct sequence to save both the prop recipe and its baked binary data?
- How to list all model files (FBX, GLB, COLLADA) available in the project?
- Where can I find the path to the baked file associated with a given prop file?

## Not here
- The structure of the prop recipe itself: defined in [editor/props/prop-types.md].
- The logic for determining if an asset is importable: handled by [editor/assets/explorer/model-import.service.md].
- The definition of asset kinds and their folder structures: found in [editor/assets/explorer/asset-kinds.md].

## How it works
### Loading a Prop Recipe
1. Call `load(projectId, file)` with a `PropFile`.
2. `this.api.getTextAssetContent(projectId, file.id)` is called to fetch the raw text content (wrapped in `firstValueFrom`).
3. `PropDocumentFile.read()` processes the raw text content to return a `PropDocument`.

### Creating a New Prop File
1. Determine the correct folder path using `AssetKinds.ofType('prop').folder`.
2. `PropDefaults.create(category)` generates default prop data.
3. `PropDocumentFile.write()` serializes the defaults into JSON content.
4. `this.api.uploadAsset()` uploads the new file to the calculated folder, resulting in a `created` asset object.
5. `this.explorer.refresh()` is called to update the explorer state.
6. The service returns the new `PropFile` object containing the ID and virtual path.

### Saving a Prop Recipe and Baked File
1. Call `save(projectId, file, prop, baked)`.
2. `this.api.updateRawAssetContent()` updates the existing `.prop` file content using `PropDocumentFile.write(prop)`.
3. Determine the parent folder using `AssetPaths.parent(file.path)`.
4. Determine the baked file name using `PropDocumentFile.bakedName(file.path.split('/').pop()!)`.
5. `this.api.uploadAsset()` uploads the `baked` bytes as a replacement asset in the parent folder.
6. `this.explorer.refresh()` is called to update the explorer state.

### Listing Model Files
1. Call `models(projectId)`.
2. `this.api.listAssets(projectId)` fetches all assets.
3. The assets are filtered using `ModelImportService.isImportable(a.virtualPath)`.
4. Each matching asset is mapped to a `ModelFile`, constructing the reference using `ASSET_URI_PREFIX`.
5. The resulting array is sorted by path locale comparison.

## Changing it
### Modifying Prop File Creation Behavior
1. Change the logic inside `create` to use a different default generator, potentially by modifying [editor/props/prop-defaults.ts].
2. Update the `type` or `folder` used in `this.api.uploadAsset` call within `create` if the asset type or location needs to change.
3. Ensure `PropDocumentFile.write` is compatible with the new default structure.

### Changing Baked File Naming Convention
1. Modify the `PropDocumentFile.bakedName` function in [editor/props/prop-document-file.ts] to alter how the binary filename is derived from the `.prop` path.
2. Update the logic in `save` to use the new naming convention when calling `this.api.uploadAsset` for the binary.

## Contracts & pitfalls
- The `load` method assumes that the asset retrieved via `file.id` is a valid prop file readable by `PropDocumentFile.read`. Failure to meet this results in a `DocumentError`.
- The `save` method requires both the recipe (`prop`) and the baked bytes (`baked`) to be provided; missing either will result in incomplete saving.
- `this.explorer.refresh()` is called after creation and saving; if this call fails or is skipped, the editor's view of the file system state will be stale.
- The `models` method relies on `ModelImportService.isImportable` correctly identifying all relevant model file paths.

## Configuration
No configuration.
