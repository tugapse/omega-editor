# AssetService (`src/app/api/services/asset.service.ts`)

This service manages all HTTP interactions with the backend API endpoints related to project assets, including listing, uploading, updating, deleting, and retrieving asset content.

## Look here to
- How do I list all assets in a project, optionally filtering by type or directory?
- What is the correct way to upload a file while tracking upload progress?
- Where should I find the API call to delete an asset permanently?
- How do I update the raw text content or the binary content of an existing asset?
- Which methods handle asset folder creation and movement?
- How can I retrieve the raw binary or text content of a specific asset?

## Not here
- The definition of asset types: found in [editor/assets/asset-type.md](/editor/assets/asset-type.md).
- The structure of API responses (e.g., `AssetResponse`): defined in models referenced by this service.
- The base API URL configuration: read from `../api-url.token`.

## How it works
### Listing Project Assets
1. Call `listAssets(projectId, type, dir)` to construct query parameters based on optional `type` or `dir`.
2. Execute `this.http.get<ProjectAssetIndexResponse>(url, { params })` to fetch the asset index.

### Uploading Asset (Standard)
1. Call `uploadAsset(projectId, file, virtualPath, assetType, onConflict)` to initiate the upload.
2. The private helper `uploadForm` constructs a `FormData` object containing the `file`, and optionally `virtual_path`, `asset_type`, and `on_conflict`.
3. Execute `this.http.post<AssetResponse>(url, formData)` to send the request.

### Uploading Asset (With Progress)
1. Call `uploadAssetWithProgress(projectId, file, folder, onConflict, fileName)`.
2. If `fileName` is not the file's name, a new `File` object is created.
3. The private helper `uploadForm` constructs `FormData` using the file and folder path.
4. Execute `this.http.post<AssetResponse>(url, formData, { reportProgress: true, observe: 'events' })` to stream events.

### Updating Asset Metadata
1. Call `updateAsset(projectId, assetId, payload)`.
2. Execute `this.http.patch<AssetResponse>(url, payload, { headers: { 'Content-Type': 'application/json' } })` to send the update payload.

### Deleting Asset
1. Call `deleteAsset(projectId, assetId, permanent)`.
2. Execute `this.http.delete<MessageResponse>(url, permanent ? { params: { permanent: '1' } } : {})` to delete, optionally setting the `permanent` flag in query parameters.

### Retrieving Raw Content
1. To get binary content, call `getRawAssetContent(projectId, assetId)` which executes `this.http.get(url, { responseType: 'blob' })`.
2. To get text content, call `getTextAssetContent(projectId, assetId)` which executes `this.http.get(url, { responseType: 'text' })`.

### Saving Scene Data
1. Call `saveSceneAsset(projectId, assetId, sceneData)`.
2. The `sceneData` object is stringified into JSON format and wrapped in an `UpdateAssetTextRequest` payload.
3. Execute `this.http.put<AssetResponse>(url, payload)` to update the text content.

## Changing it
### Changing Asset Upload Parameters
1. Modify the signature of `uploadAsset` or `uploadAssetWithProgress` to accept new optional parameters.
2. Update the corresponding call within `uploadForm` to append the new data to the `FormData` object.
3. Ensure any consuming component or service is updated to pass the new data.

### Modifying Conflict Resolution Logic
1. Change the logic inside `uploadForm` to handle a new `UploadConflictMode` value.
2. Verify that the backend API endpoint expects the new value for `on_conflict`.

### Altering Asset Deletion Behavior
1. Modify the `deleteAsset` function signature or its internal logic to change how the `permanent` flag is passed to the API.
2. Update any calling code that relies on the default behavior of `permanent = false`.

## Contracts & pitfalls
- The `uploadAssetWithProgress` method requires `onConflict` to be provided, as it is mandatory in its signature.
- `deleteAsset` uses a query parameter `permanent: '1'` for permanent deletion; ensure this string format is respected by the backend.
- `getThumbnail` returns a 404 if no thumbnail exists; consumers must handle this observable completion state.
- `updateRawAssetContent` and `saveSceneAsset` both target the `/text` endpoint; ensure the payload structure (`UpdateAssetTextRequest`) correctly distinguishes between raw text and structured scene data.

## Configuration
No configuration.
