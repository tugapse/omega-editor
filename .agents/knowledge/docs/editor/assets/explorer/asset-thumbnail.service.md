# AssetThumbnailService (`src/editor/assets/explorer/asset-thumbnail.service.ts`)

This service manages the generation, caching, and retrieval of small preview thumbnails for image assets within the Asset Explorer.

## Look here to
- How do I queue a thumbnail request for a specific asset ID and hash?
- Where is the concurrency limit for thumbnail generation set?
- How can I force a complete reset of all cached thumbnails and state?
- What is the maximum size limit before an asset is skipped for thumbnailing?
- How do I get the full, un-thumbnailed URL for an asset?

## Not here
- The underlying logic for fetching raw asset content: handled by [app/api/services/asset.service.md](/app/api/services/asset.service.md).
- The internationalization helper used for error messages: handled by [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Requesting a Thumbnail
1. `request()` is called with asset details (`projectId`, `id`, `sha`, etc.).
2. It checks if the thumbnail is already known, failed, or if the size exceeds `MAX_BYTES`.
3. If not blocked, the request is pushed to `this.queue`.
4. `pump()` is called, which checks if `this.running` is below `CONCURRENCY` and `this.queue` has items.
5. If capacity allows, `pump()` shifts a request and calls `make(next)`, incrementing `this.running`.
6. `make(req)` fetches the asset content (either raw or via `getThumbnail` if `req.picture` is true) using `firstValueFrom`.
7. The blob is scaled via `scale(blob)` to create a thumbnail URL.
8. The old thumbnail URL for that asset ID is revoked, the new URL is stored in `this.thumbs`, and `this.known` is updated.
9. `make(req)` completes, decrementing `this.running` and calling `pump()` recursively to process the next item.

### Getting Full Image URL
1. `fullImageUrl()` calls `this.assets.getRawAssetContent()` for the asset.
2. It waits for the resulting Blob via `firstValueFrom`.
3. It returns a new object URL created from the Blob.

### Clearing State
1. `clear()` iterates over all URLs in `this.thumbs()` and calls `URL.revokeObjectURL()` on each.
2. It resets `this.thumbs` to an empty Map, and clears `this.known` and `this.failed`.

## Changing it
### Adjusting Thumbnail Size or Concurrency
1. Modify the constant `THUMB_SIZE` to change the target pixel dimension.
2. Modify the constant `CONCURRENCY` to change how many thumbnails are processed simultaneously.
3. Modify the constant `MAX_BYTES` to change the file size threshold for thumbnail generation.

### Changing Asset Fetching Behavior
1. Modify the logic inside `make(req)` to change whether `this.assets.getRawAssetContent` or `this.assets.getThumbnail` is called based on `req.picture`.

## Contracts & pitfalls
- The caller of `fullImageUrl` is responsible for revoking the returned object URL if it is no longer needed.
- `request()` will silently ignore requests if the asset ID/SHA combination is already in `this.known` or `this.failed`.
- The `scale()` method relies on `createImageBitmap` and `canvas.toBlob` succeeding; failure results in the request being marked as failed in `this.failed`.
- The `thumbs` signal must be updated atomically (by creating a new Map copy) when updating the cache to ensure reactivity.

## Configuration
No configuration.
