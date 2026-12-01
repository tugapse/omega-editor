## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| PictureCache | [app/services/picture-cache.service.ts](/app/services/picture-cache.service.ts) |

This component manages the caching of picture data, specifically storing blob URLs for thumbnails retrieved from an API that requires JWT authentication. Its primary responsibility is to ensure that only the latest version of a requested picture is downloaded and displayed, while maintaining a mechanism to gracefully handle older versions still being displayed while the new one loads.

As a service provided in root scope, `PictureCache` acts as a centralized state manager for cached media assets. It interfaces with external data fetching mechanisms (via the `fetch` function) to persist image data locally as blob URLs, allowing other parts of the application, such as UI components, to access cached content without repeated network calls.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `PictureCache` | Class | Manages the lifecycle of cached picture URLs, tracking versions, pending downloads, and failures. |
| `urls` | Signal | A read-only signal holding a `ReadonlyMap<string, string>` where keys map to the cached blob URLs. |
| `load(key: string, version: string, fetch: () => Observable<Blob>): void` | Method | Initiates the download of a picture if the current version is not already cached, pending, or previously failed. |
| `forget(key: string): void` | Method | Removes a picture from the cache, revoking its associated blob URL and updating internal state. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `load` method checks for existing versions before initiating a download via `firstValueFrom(fetch())`. Upon successful retrieval, it replaces the old URL (if one exists) with the new blob URL, updates the version tracking, and commits the new map to the `urls` signal. The `forget` method explicitly revokes the URL and cleans up the associated entries in `versions` and `urls`.
- **Side Effects:** Interacts with the network via the provided `fetch` function (which returns an `Observable<Blob>`). It also mutates external state by calling `URL.revokeObjectURL()` to release browser memory associated with blob URLs.
- **Error Handling:** If the `fetch` observable stream errors, the tag is added to the `failed` set, preventing immediate re-download attempts for that specific version/key combination.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `rxjs`
- **Internal:** None