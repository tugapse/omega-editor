# AssetService (`src/app/api/services/asset.service.ts`)

This service manages all HTTP interactions with the backend API related to project assets, including listing, uploading, updating, deleting, and retrieving asset content and metadata.

## Look here to
- How do I list all assets in a project, filtering by type or directory?
- What is the correct method to upload a file while monitoring upload progress?
- Where do I find the API calls for trash management (listing, restoring, emptying)?
- How do I update the text content or binary content of an existing asset?
- Which methods handle folder creation and movement within a project's asset structure?
- How do I retrieve the raw binary or text content of a specific asset?

## Not here
- The definition of asset types: found in [editor/models/asset-types.md](/editor/models/asset-types.md).
- The structure of the API URL base: defined in `../api-url.token`.

## How it works
### Listing Project Assets
1. Call `listAssets(projectId, type?, dir?)` to construct parameters for filtering.
2. Execute `this.http.get` against `${this.baseUrl}/${projectId}/assets` with the constructed `HttpParams`.
3. Returns `Observable<ProjectAssetIndexResponse>`.

### Uploading Asset (Standard)
1. Call `uploadAsset(projectId, file, virtualPath?, assetType?, onConflict?)`.
2. Construct `FormData` using `uploadForm` method, appending file, optional paths, and conflict mode.
3. Execute `this.http.post` against `${this.baseUrl}/${projectId}/assets` with the `FormData`.
4. Returns `Observable<AssetResponse>`.

### Uploading Asset (With Progress)
1. Call `uploadAssetWithProgress(projectId, file, folder, onConflict, fileName?)`.
2. Prepare the file, potentially renaming it if `fileName` differs from `file.name`.
3. Execute `this.http.post` against `${this.baseUrl}/${projectId}/assets` with `reportProgress: true` and `observe: 'events'`.
4. Returns `Observable<HttpEvent<AssetResponse>>`.

### Updating Asset Metadata
1. Call `updateAsset(projectId, assetId, payload)`.
2. Execute `this.http.patch` against `${this.baseUrl}/${projectId}/assets/${assetId}` with `Content-Type: application/json`.
3. Returns `Observable<AssetResponse>`.

### Deleting Asset
1. Call `deleteAsset(projectId, assetId, permanent?)`.
2. Execute `this.http.delete` against `${this.baseUrl}/${projectId}/assets/${assetId}`.
3. If `permanent` is true, sends `{ params: { permanent: '1' } }`.
4. Returns `Observable<MessageResponse>`.

### Retrieving Raw Content
1. For binary content: Call `getRawAssetContent(projectId, assetId)` and execute `this.http.get` with `responseType: 'blob'`.
2. For text content: Call `getTextAssetContent(projectId, assetId)` and execute `this.http.get` with `responseType: 'text'`.

### Folder Management
1. To create: Call `createFolder(projectId, path)` and execute `this.http.post` to `/assets/folders`.
2. To move: Call `moveFolder(projectId, from, to)` and execute `this.http.patch` to `/assets/folders`.
3. To delete: Call `deleteFolder(projectId, path)` and execute `this.http.delete` to `/assets/folders` with path in params.

## Changing it
### Modifying Asset Upload Parameters
1. Modify the signature of `uploadAsset` or `uploadAssetWithProgress` to accept new optional parameters.
2. Update the `uploadForm` private method to append the new parameter to the `FormData` object.
3. Verify that the corresponding API endpoint on the backend supports the new field.

### Changing how asset content is streamed
1. If changing binary streaming: Modify `getRawAssetContent` to change `responseType` or the underlying HTTP call.
2. If changing text streaming: Modify `getTextAssetContent` to change `responseType` or the underlying HTTP call.
3. Ensure the calling component correctly handles the resulting `Blob` or `string` Observable.

## Contracts & pitfalls
- `uploadAssetWithProgress` relies on the file extension to determine the response type; this behavior is implicit.
- `deleteAsset` uses a boolean `permanent` flag which translates to a specific query parameter (`permanent: '1'`) on the DELETE request.
- `moveFolder` relies on the backend returning a 409 error if the destination path already exists.
- `getRawAssetContent` expects the response type to be `Blob` for binary assets.
- `saveThumbnail` assumes the `Content-Type` header can be derived from `image.type` or defaults to `image/jpeg`.

## Configuration
No configuration.
