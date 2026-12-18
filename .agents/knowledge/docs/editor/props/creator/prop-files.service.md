# PropFilesService (`src/editor/props/creator/prop-files.service.ts`)

This service manages the reading and writing of project prop files (.prop) and their corresponding binary baked files (.prop.bin) by interacting with the underlying asset API.

## Look here to
- How do I read the content of a specific prop file given its ID and path?
- Where is the logic to create a new prop file within a specific category?
- How should I save both the recipe content and the baked binary data for a prop?
- How can I retrieve a list of all importable model files for a project?
- What is the correct way to fetch the raw bytes of an asset using its reference URI?

## Not here
- The structure and definition of a prop recipe: defined in [editor/props/prop-types.md].
- The default values used when creating a new prop: defined in [editor/props/prop-defaults.md].
- The logic for determining if an asset is importable: handled by [editor/assets/explorer/model-import.service.md].
- How to refresh the asset explorer state: called via [editor/assets/explorer/assets-explorer.service.md].

## How it works
### Loading a Prop Recipe
1. Call `load(projectId, file)` which first calls `this.api.getTextAssetContent(projectId, file.id)` to get the asset content as an Observable.
2. `firstValueFrom` converts the Observable to a Promise, yielding the text content.
3. `PropDocumentFile.read` parses the text content into a `PropDocument`.

### Creating a New Prop File
1. Determine the correct asset folder using `AssetKinds.ofType('prop').folder`.
2. Call `this.api.uploadAsset` to create the new `.prop` file, using `PropDocumentFile.write(PropDefaults.create(category))` as content.
3. Upon successful creation, `this.explorer.refresh()` is called, and the new `PropFile` object is returned.

### Saving a Prop Recipe and Baked File
1. Call `this.api.updateRawAssetContent` to save the recipe content (`PropDocumentFile.write(prop)`) to the existing `.prop` file ID.
2. Determine the parent folder and the baked file name using `AssetPaths.parent` and `PropDocumentFile.bakedName`.
3. Call `this.api.uploadAsset` again to upload the `baked` bytes as the `.prop.bin` file in the correct location, using 'replace' mode.
4. `this.explorer.refresh()` is called to update the view.

### Listing Model Files
1. Call `this.api.listAssets(projectId)` to get all assets in the project.
2. Filter the results using `ModelImportService.isImportable` to select only model files.
3. Map the filtered assets to `ModelFile` objects, prefixing the reference with `ASSET_URI_PREFIX`.
4. The resulting list is sorted by path.

## Changing it
### Changing the default folder for prop files
1. Modify the logic within `AssetKinds.ofType('prop').folder` in [editor/assets/explorer/asset-kinds.ts] to return the desired folder path.
2. If the folder structure changes, verify that `PropDocumentFile.write` and `PropDefaults.create` still produce valid content for the new location.

### Modifying how baked files are named
1. Update the `PropDocumentFile.bakedName` function in [editor/props/prop-document-file.ts] to implement the new naming convention.
2. Ensure that `save` correctly calculates the folder path using `AssetPaths.parent` before calling `this.api.uploadAsset` for the baked file.

## Contracts & pitfalls
- The `load` method assumes that the asset retrieved via `file.id` is a valid prop file readable by `PropDocumentFile.read`; otherwise, a `DocumentError` is thrown.
- The `save` method requires the caller to provide both the recipe (`PropDocument`) and the corresponding binary data (`Uint8Array`).
- `this.explorer.refresh()` is called after creation and saving; changes to the asset state might be visible only after this call completes.
- `assetBytes` relies on the reference URI starting with `ASSET_URI_PREFIX` to correctly derive the asset ID for `getRawAssetContent`.

## Configuration
No configuration.
