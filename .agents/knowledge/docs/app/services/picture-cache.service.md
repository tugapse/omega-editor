## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| PictureCache | [app/services/picture-cache.service.ts](/app/services/picture-cache.service.ts) |

This component is responsible for managing and caching image assets, specifically those requiring JWT authentication, by storing them as blob URLs. Its primary function is to ensure that the most recent version of a requested picture is downloaded and displayed, while gracefully handling concurrent requests and version updates.

It acts as a dedicated service layer within the application architecture, managing the lifecycle of cached assets. It interacts with the application's data flow by providing methods to load and forget specific picture keys, ensuring that the UI layer can reliably access image URLs without redundant network calls.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `load(key: string, version: string, fetch: () => Observable<Blob>): void` | Method | Initiates the download and caching of a picture identified by `key` and `version`. It only proceeds if the requested version is not already cached, pending, or previously failed. |
| `forget(key: string): void` | Method | Removes a picture from the cache, revoking its associated blob URL and clearing its version tracking. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `load` method checks internal state (`versions`, `pending`, `failed`) before initiating a download via the provided `fetch` observable. Upon successful download, it revokes any existing URL for that key, creates a new blob URL, updates the internal map, and sets the version. The `forget` method explicitly revokes the URL and removes the key from tracking maps.
- **Side Effects:** Interacts with the browser's URL object (`URL.createObjectURL`, `URL.revokeObjectURL`), which constitutes interaction with external browser state/APIs.
- **Error Handling:** If the `fetch()` observable errors, the tag is added to the `failed` set, preventing immediate re-download attempts for that specific version tag.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`
- **Internal:** None
