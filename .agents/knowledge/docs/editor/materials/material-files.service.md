# MaterialFilesService (`src/editor/materials/material-files.service.ts`)

This service manages the creation, saving, and tracking of material files (`.mat`) by interacting with the underlying asset API.

## Look here to
- How to create a new material file using `create`?
- Where is the logic to check if a material has changed since it was last saved?
- How to persist all materials used by a given scene using `saveChanged`?
- What is the structure of the `CreatedMaterial` object returned upon creation?
- How are materials extracted from a `Scene` object using `sharedMaterials`?

## Not here
- The core logic for asset uploading and updating is handled by the asset API ([app/api/services/asset.service.md]).
- Asset path generation logic is defined in ([editor/assets/explorer/asset-paths.ts](/editor/assets/explorer/asset-paths.md)).
- The definition of asset types is in ([editor/assets/explorer/asset-kinds.ts](/editor/assets/explorer/asset-kinds.md)).

## How it works
### Creating a new material file
1. Call `create(projectId, folder, name, material)`.
2. Determine the target folder using `folder` or the default from `AssetKinds.ofType('material').folder`.
3. Generate the file name using `AssetPaths.free` based on the name and available names in the specified folder.
4. Convert the `ColorMaterial` to text content using `MaterialAssets.text`.
5. Create a `File` object from the text content.
6. Upload the asset via `this.api.uploadAsset` using the project ID, file, folder, type 'material', and 'rename' operation.
7. Construct the URI using `ASSET_URI_PREFIX` and the returned asset ID.
8. Store the content in the internal `written` map.
9. Refresh the asset explorer via `this.explorer.refresh()`.
10. Return the `CreatedMaterial` structure.

### Saving a shared material
1. Call `save(projectId, material)`.
2. Validate that the material's `assetUri` starts with `ASSET_URI_PREFIX`.
3. Convert the `ColorMaterial` to text content using `MaterialAssets.text`.
4. Update the raw asset content via `this.api.updateRawAssetContent`, using the URI slice (without prefix) as the key.
5. Update the internal `written` map with the new content.

### Saving all changed materials in a scene
1. Call `saveChanged(projectId, scene)`.
2. Iterate over all materials returned by `sharedMaterials(scene)`.
3. For each material, check if it has changed using `this.changed(material)`. If not, skip.
4. If changed, call `this.save(projectId, material)` and increment the count.
5. Return the total count of written materials.

## Changing it
### Modifying material creation folder logic
1. Update the logic within `create` to use a different default folder source if `folder` is empty.
2. Ensure the new default folder path is correctly referenced by `AssetKinds.ofType('material').folder` or adjust the fallback logic in `create`.
3. Test the `create` flow to verify the resulting `uri` and `path` are correct.

### Changing how materials are tracked upon loading
1. Modify the `remember(material)` method to alter how the content is stored in `this.written` if the material URI is present.
2. If the change affects comparison, update the `changed(material)` method to reflect the new comparison logic.

## Contracts & pitfalls
- The `written` map relies on the `assetUri` being present and correctly prefixed with `ASSET_URI_PREFIX` for tracking.
- `save` requires the input `material.assetUri` to strictly start with `ASSET_URI_PREFIX`, otherwise it throws an error.
- `saveChanged` relies on `sharedMaterials` correctly identifying all relevant materials from the `Scene` object.
- `MaterialAssets.text(material)` must consistently produce the same string representation for the same `ColorMaterial` instance across calls for `changed` to work reliably.

## Configuration
No configuration.
