# PictureCache (`app/services/picture-cache.service.ts`)

This service manages in-memory caching of picture URLs (as blob URLs) retrieved from an API, tracking versions to ensure newer images are downloaded while older ones remain visible until replacement.

## Look here to
- implement logic to check if a picture is already cached or pending download before initiating a fetch
- clear cached URLs when a scene or project associated with a picture is removed
- understand how versioning dictates which picture URL is displayed when multiple versions exist
- modify the download process to handle specific error states beyond simple failure

## Not here
- The definition of the JWT required for API thumbnails (implied by usage)
- The implementation of the `fetch` function that returns an `Observable<Blob>`
- The mechanism for tracking the scene or project context that triggers `forget`

## How it works
### Loading a picture
1. Check if the requested `version` matches the stored version for the `key` in `this.versions`, or if the tag (`key@version`) is in `this.pending` or `this.failed`. If any are true, the function returns immediately.
2. If not cached or pending, the tag is added to `this.pending`.
3. `firstValueFrom(fetch())` is called to start the download.
4. On success (`.then`):
    a. The existing URL for the `key` is revoked using `URL.revokeObjectURL(old)` if it exists.
    b. A new blob URL is created from the received `blob` and stored in the map.
    c. `this.versions` is updated with the new `version`.
    d. `this.urls` is updated with the new map.
5. On failure (`.catch`): The tag is added to `this.failed`.
6. In all cases (`.finally`): The tag is removed from `this.pending`.

### Forgetting a picture
1. Check if a URL exists for the given `key` in `this.urls()`. If not, the function returns.
2. The existing URL is revoked using `URL.revokeObjectURL(url)`.
3. The `key` is removed from `this.urls()`, `this.versions`, and the map is updated.

## Changing it
### Modifying the download success logic
1. Adjust the logic within the `.then` block of `load` to handle the replacement of the old URL differently (e.g., logging instead of revoking).
2. Ensure the `this.urls.set(map)` call correctly reflects the state change after URL revocation.
3. Verify that `this.versions.set(key, version)` is called only after successful blob reception.

### Changing the failure handling
1. Modify the `.catch` block in `load` to trigger a different side effect (e.g., notifying a logging service) instead of just adding the tag to `this.failed`.
2. Ensure that `this.pending.delete(tag)` still executes in the `.finally` block regardless of the error.

## Contracts & pitfalls
- `load` assumes the provided `fetch` function returns an `Observable<Blob>` that resolves successfully or rejects.
- The service relies on `URL.revokeObjectURL` being called correctly for every URL created via `URL.createObjectURL` to prevent memory leaks.
- If `load` is called with a version that is already present, the download is skipped, meaning stale data might persist if the caller doesn't manage version progression.
- `forget` must be called if the associated scene/project is deleted to prevent orphaned blob URLs.

## Configuration
No configuration.
