## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **AssetService** | [app/api/services/asset.service.ts](/app/api/services/asset.service.ts) |

This service is responsible for encapsulating all client-side interactions with the asset management API endpoints. Its primary responsibility is to abstract the HTTP communication layer, providing strongly typed methods for operations such as listing, uploading, updating, deleting, and retrieving the raw content of project assets.

It acts as the dedicated data access layer for all asset-related business logic within the application. It consumes configuration from [../api-url.token](/../api-url.token.md) and relies on various data structures defined in [../models/omega-api.models.md](/../models/omega-api.models.md) to ensure type safety across all API calls.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `listAssets` | Method | Retrieves an index of assets for a given project, allowing filtering by asset type or directory. Returns an Observable of `ProjectAssetIndexResponse`. |
| `uploadAsset` | Method | Uploads a file to a project using a standard POST request. Returns an Observable of `AssetResponse`. |
| `uploadAssetWithProgress` | Method | Uploads a file while reporting progress events. Returns an Observable of `HttpEvent<AssetResponse>`. |
| `updateAsset` | Method | Updates metadata or relocates an existing asset identified by its ID. Returns an Observable of `AssetResponse`. |
| `deleteAsset` | Method | Deletes an asset from the project, optionally marking it as permanent deletion. Returns an Observable of `MessageResponse`. |
| `listTrash` | Method | Retrieves a list of assets currently in the project's trash bin. Returns an Observable of `{ assets: AssetResponse[] }`. |
| `restoreAsset` | Method | Moves a specific asset from the trash back into active use. Returns an Observable of `AssetResponse`. |
| `emptyTrash` | Method | Permanently deletes all assets within the project's trash bin. Returns an Observable of `{ removed: number }`. |
| `getAssetUsages` | Method | Finds all other assets within the project that reference a specific asset by ID. Returns an Observable of `{ usages: AssetResponse[] }`. |
| `createFolder` | Method | Creates a new, empty folder within the project structure. Returns an Observable of `{ path: string }`. |
| `moveFolder` | Method | Renames or moves a folder, including all its contents. Returns an Observable of `{ path: string; moved: number }`. |
| `deleteFolder` | Method | Moves a folder and all its contents to the trash, then removes the folder structure. Returns an Observable of `{ trashed: number }`. |
| `getRawAssetContent` | Method | Streams the raw binary content of an asset as a Blob. Returns an Observable of `Blob`. |
| `getTextAssetContent` | Method | Retrieves the text content of an asset. Returns an Observable of `string`. |
| `getThumbnail` | Method | Fetches the thumbnail image associated with an asset. Returns an Observable of `Blob`. |
| `saveThumbnail` | Method | Uploads or updates the thumbnail image for a specific asset. Returns an Observable of `{ thumbnailAt: string }`. |
| `updateRawAssetContent` | Method | Updates the text/code content of an asset using a PUT request. Returns an Observable of `AssetResponse`. |
| `updateBinaryAssetContent` | Method | Replaces the binary content of an existing asset. Returns an Observable of `AssetResponse`. |
| `saveSceneAsset` | Method | Updates the raw JSON content of a scene asset. Returns an Observable of `AssetResponse`. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service constructs specific HTTP requests (GET, POST, PATCH, DELETE, PUT) by dynamically building URLs based on the project ID and asset ID. It uses `HttpParams` to conditionally add query parameters for filtering or control flags. File uploads are managed by constructing `FormData` objects to correctly package files and metadata for the backend API.
- **Side Effects:** Interacts heavily with the network via `HttpClient` to perform CRUD operations against the remote API.
- **Error Handling:** Relies on RxJS Observables to propagate network errors or HTTP status code failures from the underlying `HttpClient` calls. No explicit try/catch blocks are present for network error handling within the service methods.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- `API_URL` — The base URL for the API endpoint, sourced from `../api-url.token`.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/common/http`, `rxjs`
- **Internal:** [../models/omega-api.models.md](/../models/omega-api.models.md), [../api-url.token.md](/../api-url.token.md), @editor/models/asset-types