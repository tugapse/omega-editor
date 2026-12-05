## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AssetService | /app/api/services/asset.service.ts |

This component is responsible for encapsulating all client-side interactions with the backend API concerning project assets. Its primary responsibility is to provide a unified, observable interface for performing CRUD operations—listing, uploading, updating, deleting, and retrieving the raw content of assets—within a specified project context. It abstracts the complexity of HTTP requests, parameter construction, and data serialization away from the calling components.

The `AssetService` functions as a core service layer within the application's architecture. It acts as the intermediary between the application logic and the remote asset management system, coordinating requests against the base URL defined in [../api-url.token.md]. It relies heavily on data models defined in [../models/omega-api.models.md] to structure requests and interpret responses, ensuring type safety across all asset operations.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `listAssets` | Function | Retrieves an index of all assets for a given project, optionally filtered by type or directory. Returns an Observable of `ProjectAssetIndexResponse`. |
| `uploadAsset` | Function | Uploads a file to a project using a standard POST request. Returns an Observable of `AssetResponse`. |
| `uploadAssetWithProgress` | Function | Uploads a file while reporting progress events. Returns an Observable of `HttpEvent<AssetResponse>`. |
| `updateAsset` | Function | Updates metadata or relocates an existing asset identified by its ID. Returns an Observable of `AssetResponse`. |
| `deleteAsset` | Function | Removes an asset from the project, optionally marking it as permanently deleted. Returns an Observable of `MessageResponse`. |
| `listTrash` | Function | Retrieves a list of assets currently in the project's trash bin. Returns an Observable of `{ assets: AssetResponse[] }`. |
| `restoreAsset` | Function | Moves a specified asset from the trash back into active use. Returns an Observable of `AssetResponse`. |
| `emptyTrash` | Function | Permanently deletes all assets currently residing in the project's trash. Returns an Observable of `{ removed: number }`. |
| `getAssetUsages` | Function | Finds all other assets within the project that reference the specified asset. Returns an Observable of `{ usages: AssetResponse[] }`. |
| `createFolder` | Function | Creates a new, empty folder within the project's asset structure. Returns an Observable of `{ path: string }`. |
| `moveFolder` | Function | Renames or moves a folder and all its contents. Returns an Observable of `{ path: string; moved: number }`. |
| `deleteFolder` | Function | Moves a folder and all its contents to the trash, then removes the folder structure. Returns an Observable of `{ trashed: number }`. |
| `getRawAssetContent` | Function | Streams the raw binary content of an asset as a `Blob`. |
| `getTextAssetContent` | Function | Streams the text content of an asset as a string. |
| `getThumbnail` | Function | Retrieves the thumbnail image associated with an asset as a `Blob`. |
| `saveThumbnail` | Function | Uploads or updates the thumbnail image for a specific asset. Returns an Observable of `{ thumbnailAt: string }`. |
| `updateRawAssetContent` | Function | Updates the text/code content of an asset using a PUT request. Returns an Observable of `AssetResponse`. |
| `updateBinaryAssetContent` | Function | Replaces the binary content of an existing asset. Returns an Observable of `AssetResponse`. |
| `saveSceneAsset` | Function | Updates the raw JSON content of a scene asset. Returns an Observable of `AssetResponse`. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service constructs specific HTTP endpoints based on project and asset IDs. It dynamically builds `HttpParams` for filtering in `listAssets` and constructs `FormData` objects when uploading files (`uploadAsset`, `uploadAssetWithProgress`). It handles different response types (`Blob`, `string`, `AssetResponse`) based on the specific API endpoint being called.
- **Side Effects:** Interacts with the network via `HttpClient` for all operations (GET, POST, PATCH, DELETE, PUT).
- **Error Handling:** Relies on RxJS Observables to propagate network errors. Specific error handling logic is not implemented within the service methods themselves, relying on the consumer to subscribe and handle potential HTTP errors.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- `API_URL` — The base URL for the backend API. Defaults to the value provided in the imported token file.

**Module Dependencies:**
- **Standard/External:** `rxjs`, `@angular/common/http`
- **Internal:** [../models/omega-api.models.md] (for `AssetResponse`, `MessageResponse`, etc.), [../editor/models/asset-types.md] (for `EngineAssetType`)
