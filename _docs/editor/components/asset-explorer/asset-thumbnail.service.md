## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AssetThumbnailService | [src/editor/components/asset-explorer/asset-thumbnail.service.ts](/src/editor/components/asset-explorer/asset-thumbnail.service.ts) |

This component is responsible for generating small, browser-side previews (thumbnails) of image assets stored within the editor's project. It manages a queue of thumbnail requests, ensuring that image processing is done concurrently without overwhelming the system, respecting a defined concurrency limit. It handles both raw image assets and saved pictures from scenes or prefabs.

This service acts as a specialized utility service within the editor's asset management layer. It relies on [AssetService](/src/app/api/services/asset.service.md) to fetch raw asset content or specialized thumbnail data. It exposes its generated thumbnails via a signal, allowing UI components like the Asset Explorer to reactively display the previews.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `AssetThumbnailService` | Class | Manages the lifecycle of thumbnail generation and retrieval for assets. |
| `thumbs` | Signal | A signal holding a `ReadonlyMap` where keys are asset IDs and values are the corresponding blob URLs of their thumbnails. |
| `request` | Method | Queues a thumbnail generation request for a specific asset, provided it hasn't been processed or failed previously. |
| `fullImageUrl` | Method | Fetches the full-size object URL for an asset, which the caller is responsible for revoking. |
| `clear` | Method | Invalidates and revokes all currently held thumbnail URLs, clearing the service's internal state. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service uses a worker pool pattern (`pump` and `make`) to process requests from the `queue` up to the `CONCURRENCY` limit. When a request is processed, it first fetches the asset content (either raw or via `getThumbnail`). This blob is then scaled down using the browser's `createImageBitmap` and `canvas` API to fit the `THUMB_SIZE`. The resulting blob is converted to a URL and stored in the `thumbs` signal.
- **Side Effects:** Interacts with the network via `AssetService` calls (fetching asset content). Mutates internal state (`known`, `failed`, `queue`, `running`). Creates and manages browser-side Blob URLs using `URL.createObjectURL` and revokes them using `URL.revokeObjectURL`.
- **Error Handling:** If thumbnail generation fails for any reason during the `make` process, the asset ID and hash are added to the `failed` set, preventing future attempts for that specific asset/hash combination.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`, `document` (Browser API)
- **Internal:** [AssetService](/src/app/api/services/asset.service.md)