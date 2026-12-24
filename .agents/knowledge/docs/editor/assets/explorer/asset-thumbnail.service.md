# AssetThumbnailService (`src/editor/assets/explorer/asset-thumbnail.service.ts`)

This service manages the asynchronous generation and caching of small preview thumbnails for assets within the Asset Explorer, using browser canvas capabilities.

## Look here to
- How to queue a new thumbnail request for an asset or a saved picture?
- What is the concurrency limit for thumbnail generation?
- Where is the logic to generate a thumbnail from a raw Blob asset?
- How can I force a complete refresh of all cached thumbnails?
- What happens if a thumbnail generation fails for a specific asset?

## Not here
- Getting the raw content of an asset: handled by [app/api/services/asset.service.ts](/app/api/services/asset.service.md).
- Internationalization strings: managed by [i18n/i18n.ts](/i18n/i18n.md).
- The definition of the `ThumbRequest` structure itself.

## How it works
### Requesting a Thumbnail
1. A call to `request(projectId, id, sha, size, picture, font)` checks if the thumbnail is already known or failed, or if the size exceeds `MAX_BYTES`.
2. If conditions pass, the request is pushed to `this.queue`, and `pump()` is called.
3. `pump()` runs as long as `this.running < CONCURRENCY` and `this.queue` has items.
4. For each item, `this.running` is incremented, and `make(next)` is called.
5. Upon completion of `make`, `this.running` is decremented, and `pump()` is called again to check for more work.

### Generating a Single Thumbnail (`make`)
1. `make(req)` first fetches the source data: either `this.assets.getThumbnail(...)` if `req.picture` is true, or `this.assets.getRawAssetContent(...)` otherwise.
2. The resulting `blob` is processed: if `req.font` is true, `FontSample.draw(blob, THUMB_SIZE)` is called; otherwise, `this.scale(blob)` is called.
3. The resulting URL is stored in `this.thumbs`, and `this.known` is updated with the asset's `sha`.
4. If an error occurs during processing, the key `${req.id}:${req.sha}` is added to `this.failed`.

### Scaling a Blob (`scale`)
1. `scale(blob)` converts the input `blob` to an `ImageBitmap`.
2. It calculates scaling ratios based on `THUMB_SIZE` and the bitmap's dimensions.
3. A canvas is created, and the bitmap is drawn onto it using `ctx.drawImage`.
4. The canvas is converted to a PNG `Blob`, and its URL is returned.

## Changing it
### Adjusting Thumbnail Size or Concurrency
1. Modify the constant `THUMB_SIZE` to change the target pixel dimension.
2. Modify the constant `CONCURRENCY` to limit the number of simultaneous thumbnail generation tasks.
3. If changing `MAX_BYTES` affects asset loading behavior, ensure the caller respects the new limit.

### Changing Thumbnail Source Logic
1. If you need to change how a saved picture is fetched, modify the logic inside `make` where `req.picture` is checked, potentially altering the call to `this.assets.getThumbnail`.
2. If you need to change the scaling algorithm, modify `this.scale` or introduce a new path in `make` that calls a different processing function.

## Contracts & pitfalls
- The `thumbs` signal must be read by components to trigger UI updates; stale data requires calling `clear()`.
- The caller of `fullImageUrl` is responsible for revoking the returned object URL.
- The `request` method silently ignores requests if the asset is already known (`this.known.get(id) === sha`) or if it has previously failed (`this.failed.has(key)`).
- The `scale` method relies on `document.createElement('canvas')` being available in the execution environment.

## Configuration
No configuration.
