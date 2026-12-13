# AssetThumbnailService (`src/editor/components/asset-explorer/asset-thumbnail.service.ts`)

This service manages the creation and caching of small, browser-generated previews (thumbnails) for image assets used in the Asset Explorer.

## Look here to
- How to request a thumbnail for a specific asset ID and content hash (`sha`)
- How to clear all cached thumbnails when switching projects
- What limits exist on the size of assets that can be thumbnailed (`MAX_BYTES`)
- How to get the full, un-thumbnailed image URL for an asset
- How the concurrency limit (`CONCURRENCY`) affects thumbnail generation speed

## Not here
- The core logic for fetching raw asset content: handled by `AssetService` ([app/api/services/asset.service.md]).
- The internationalization context used for error messages: handled by `i18n` ([i18n/i18n.md]).
- The actual rendering logic of the Asset Explorer grid that consumes the `thumbs` signal.

## How it works
### Requesting a Thumbnail
1. `request(projectId, id, sha, size, picture)` is called to queue a thumbnail request.
2. It checks if the thumbnail is already known (`this.known`), if it has previously failed (`this.failed`), or if the asset size exceeds `MAX_BYTES`.
3. If valid, the request is added to `this.queue`, and `pump()` is called.
4. `pump()` runs as long as the number of running tasks (`this.running`) is below `CONCURRENCY` and the queue is not empty.
5. `pump()` dequeues a request and calls `make(next)`.
6. `make(req)` attempts to fetch the asset content (either raw content or a scene picture via `this.assets.getThumbnail`).
7. The blob is passed to `scale(blob)` to generate a scaled image blob URL.
8. Upon success, the old thumbnail URL for that ID is revoked, the new URL is stored in `this.thumbs`, and `this.known` is updated.
9. If `make` fails, the ID:SHA key is added to `this.failed`.

### Getting Full Image URL
1. `fullImageUrl(projectId, id)` calls `this.assets.getRawAssetContent(projectId, id)` to get the raw asset blob.
2. `URL.createObjectURL()` is used on the returned blob to generate and return the full URL.

## Changing it
### Adjusting Thumbnail Size and Limits
1. Modify `THUMB_SIZE` constant to change the maximum side length of generated previews.
2. Modify `CONCURRENCY` constant to change the maximum number of simultaneous thumbnail downloads.
3. Modify `MAX_BYTES` constant to change the maximum file size allowed for thumbnail generation.

### Changing Asset Fetching Behavior
1. If the logic for fetching a scene picture needs modification, update the call within `make(req)` to use `this.assets.getThumbnail(req.projectId, req.id)` differently.
2. If the logic for fetching raw content needs modification, update the call within `make(req)` to use `this.assets.getRawAssetContent(req.projectId, req.id)` differently.

## Contracts & pitfalls
- The caller of `fullImageUrl` is responsible for revoking the returned object URL when it is no longer needed.
- The `request` method relies on `this.known` and `this.failed` to prevent redundant work; if these maps are manipulated externally, the service may process duplicates or ignore valid requests.
- The `scale` function assumes `canvas.getContext('2d')` will succeed; failure here results in a thumbnail failure being recorded.
- The `thumbs` signal must be read by components that are prepared to handle a potentially empty or incomplete map.

## Configuration
No configuration.
