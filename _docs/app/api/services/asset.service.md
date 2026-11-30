## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **AssetService** | [app/api/services/asset.service.ts](/app/api/services/asset.service.ts) |

This service is responsible for encapsulating all client-side logic required to interact with the backend API endpoints related to project assets. Its primary duty is to abstract the HTTP communication layer, providing strongly typed methods for CRUD operations (Create, Read, Update, Delete) on assets, including handling both metadata updates and binary/text content streaming.

It serves as the dedicated service layer for asset management within the application. It consumes configuration from [../api-url.token](/app/api/services/api-url.token.md) and relies on models defined in [../models/omega-api.models.md](/app/models/omega-api.models.md) to ensure type safety across all API interactions.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `listAssets` | Method | Retrieves an index of assets for a given project, supporting optional filtering by asset type or directory path. Returns `Observable<ProjectAssetIndexResponse>`. |
| `uploadAsset` | Method | Uploads a new file to a project, allowing specification of a virtual path and asset type. Returns `Observable<AssetResponse>`. |
| `updateAsset` | Method | Modifies the metadata of an existing asset using a PATCH request. Returns `Observable<AssetResponse>`. |
| `deleteAsset` | Method | Removes an asset from the project's database and storage. Returns `Observable<MessageResponse>`. |
| `getRawAssetContent` | Method | Streams the raw binary content of a specified asset. Returns `Observable<Blob>`. |
| `getTextAssetContent` | Method | Streams the raw text content of a specified asset. Returns `Observable<string>`. |
| `updateRawAssetContent` | Method | Replaces the text content of an asset, typically used for code or JSON data. Returns `Observable<AssetResponse>`. |
| `updateBinaryAssetContent` | Method | Replaces the binary content of an existing asset (e.g., images, audio). Returns `Observable<AssetResponse>`. |
| `saveSceneAsset` | Method | Specifically updates the text content of an asset with structured scene data, serializing the input object to JSON. Returns `Observable<AssetResponse>`. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service constructs specific RESTful URLs based on the project ID and asset ID. It dynamically builds `HttpParams` for filtering in `listAssets` and uses `FormData` for multipart uploads in `uploadAsset` and `updateBinaryAssetContent`. It correctly sets `responseType` ('blob' or 'text') on the `HttpClient` calls to handle different data formats.
- **Side Effects:** Interacts heavily with the network via `HttpClient` for all API calls (GET, POST, PATCH, DELETE, PUT).
- **Error Handling:** No explicit try/catch blocks are present; error handling relies on the RxJS Observable stream mechanism to propagate HTTP errors from the underlying `HttpClient`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- `API_URL` — The base URL for the API endpoint, injected from `../api-url.token`.

**Module Dependencies:**
- **Standard/External:** `HttpClient`, `HttpParams`, `Observable`, `FormData` (Browser API).
- **Internal:** [../models/omega-api.models.md](/app/models/omega-api.models.md), [../api-url.token](/app/api/services/api-url.token.md), `@editor/models/asset-types` (External/Scoped).