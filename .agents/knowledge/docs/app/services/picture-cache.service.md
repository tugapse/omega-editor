# PictureCache (`src/app/services/picture-cache.service.ts`)

This service manages the caching of picture data, storing blob URLs for images that require JWT authentication, ensuring only the latest version is kept.

## Look here to
- How to trigger a download for a specific picture version using `load`.
- Where to clear cached image URLs when a picture is no longer needed using `forget`.
- How the service prevents redundant downloads for the same picture key and version.
- What happens if the `fetch` observable provided to `load` fails.

## Not here
- The definition of the JWT requirement for thumbnails, which is implied by the service's purpose.
- The specific implementation of the `fetch` function, which must return an `Observable<Blob>`.

## How it works
### Loading a picture
1. Check if the picture's current version matches the requested `version` in `this.versions`, or if the tag (`${key}@${version}`) is already in `this.pending` or `this.failed`. If any are true, the function returns immediately.
2. Add the tag to `this.pending`.
3. Call `firstValueFrom(fetch())` to start the download.
4. If successful (`.then`):
    a. Retrieve the current map of URLs from `this.urls()`.
    b. If an `old` URL exists for the `key`, revoke it using `URL.revokeObjectURL(old)`.
    c. Create a new blob URL from the received `blob`.
    d. Update the map: set the new URL for the `key`, set the `version` in `this.versions`, and update `this.urls` with the new map.
5. If the download fails (`.catch`): Add the tag to `this.failed`.
6. In all cases (`.finally`): Remove the tag from `this.pending`.

### Forgetting a picture
1. Check if a URL exists for the `key` in `this.urls()`. If not, the function returns.
2. Revoke the existing URL using `URL.revokeObjectURL(url)`.
3. Create a new map from `this.urls()`.
4. Delete the `key` from the map, delete the entry from `this.versions`, and update `this.urls` with the modified map.

## Changing it
### Modifying download logic
1. Adjust the initial check in `load` if you need to allow downloads even if a version is already present.
2. Modify the logic inside the `.then` block to handle URL creation or storage differently.
3. Ensure that if you change how `this.versions` is updated, you also update the logic in `forget` to maintain consistency.

### Changing cleanup behavior
1. If you need to change how URLs are revoked, modify the `URL.revokeObjectURL` calls in both `load` and `forget`.
2. If you need to change the state tracking, modify the usage of `this.pending` and `this.failed` sets in `load`.

## Contracts & pitfalls
- The `fetch` function passed to `load` must return an `Observable<Blob>`.
- When `load` succeeds, the old blob URL associated with the `key` must be revoked if it exists, or memory will leak.
- The service relies on `URL.revokeObjectURL` being called correctly in both `load` (on success) and `forget`.
- The `urls` signal must be updated atomically when modifying the underlying map to ensure consistency across consumers.

## Configuration
No configuration.
