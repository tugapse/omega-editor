# CubemapFilesService (`src/editor/cubemap/cubemap-files.service.ts`)

This service manages the lifecycle of `.cubemap` files within the project, providing methods to create, load, and save cubemap data via the asset API.

## Look here to
- how to create a new cubemap file with a specific name and folder
- what to do to load the image data from an existing cubemap file reference
- how to persist changes to a cubemap file, triggering a scene reload
- where to get the raw image bytes for a specific side of a cubemap
- how the service determines the correct folder path for a new cubemap

## Not here
- The definition of `CubemapFileRef`: see `CubemapFileRef` interface in this file.
- The implementation details of asset uploading/retrieval: see `AssetService` ([app/api/services/asset.service.md]).
- The logic for determining asset kinds: see `AssetKinds` ([editor/assets/explorer/asset-kinds.md]).
- The logic for generating file names: see `AssetPaths` ([editor/assets/explorer/asset-paths.md]).

## How it works
### Creating a Cubemap File
1. Determine the target folder using `folder` argument or default to the cubemap kind's folder via `AssetKinds.ofType('cubemap').folder`.
2. Generate a unique file name using `AssetPaths.free` based on the provided `name`.
3. Create a `File` object containing an empty cubemap structure (`CubemapFile.write({})`).
4. Upload this file using `this.api.uploadAsset` to the specified project, folder, and asset type ('cubemap').
5. Refresh the asset explorer using `this.explorer.refresh()`.
6. Return the resulting `CubemapFileRef` containing the asset ID and virtual path.

### Loading a Cubemap File
1. Retrieve the raw text content of the cubemap file using `this.api.getTextAssetContent` based on the `CubemapFileRef` ID.
2. Parse this content into `CubemapImages` using `CubemapFile.read`.

### Saving a Cubemap File
1. Update the raw asset content using `this.api.updateRawAssetContent`, serializing the `CubemapImages` using `CubemapFile.write`.
2. Trigger a cubemap reload in the resources system using `Resources.reloadCubemap` referencing the file's URI.

### Getting Image Bytes
1. Resolve the asset ID from the provided URI using `TextureRefs.assetId(uri)`.
2. Fetch the raw asset content (Blob) using `this.api.getRawAssetContent`.

## Changing it
### Changing the default folder for new cubemaps
1. Modify the logic within `create` to alter how `where` is determined, potentially bypassing `AssetKinds.ofType('cubemap').folder`.
2. Ensure that if the folder is explicitly provided, it takes precedence over the kind's default folder.

### Altering the asset upload mechanism
1. Modify the call to `this.api.uploadAsset` in `create` to change the asset type string ('cubemap') or the final action ('rename').
2. If changing the upload mechanism, ensure `this.explorer.refresh()` is still called to reflect changes in the explorer view.

## Contracts & pitfalls
- The `load` method assumes the asset content retrieved via `this.api.getTextAssetContent` is valid JSON structured as a cubemap file.
- The `save` method relies on `Resources.reloadCubemap` correctly interpreting the asset ID derived from the `CubemapFileRef`.
- The `image` method relies on `TextureRefs.assetId(uri)` correctly resolving the URI to an asset ID, or falling back to an empty string if resolution fails.

## Configuration
No configuration.
