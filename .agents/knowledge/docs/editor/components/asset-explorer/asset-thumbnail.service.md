## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AssetThumbnailService | /editor/components/asset-explorer/asset-thumbnail.service.ts |

This component is responsible for generating small, browser-rendered previews (thumbnails) of image assets used within the Asset Explorer. It manages a queue of thumbnail requests, ensuring that assets are downloaded, scaled down using the HTML Canvas API, and stored as blob URLs. The service uses content hashes (`sha`) to ensure that if an asset is replaced, a new thumbnail is generated, maintaining data integrity for the previews.

It functions as a specialized service layer within the editor's asset management system. It relies on the [AssetService](/app/api/services/asset.service.md) to fetch the raw asset content or pre-generated thumbnails. It acts as a consumer of asset data, transforming it into viewable, cached representations that the UI components read via the `thumbs` signal.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `AssetThumbnailService` | Class | Manages the lifecycle of thumbnail generation and retrieval. |
| `thumbs` | Signal | A read-only signal holding a `ReadonlyMap<string, string>` mapping asset IDs to their corresponding thumbnail blob URLs. |
| `request(projectId: string, id: string, sha: string, size: number, picture: boolean): void` | Method | Queues a thumbnail generation request for a specific asset. It returns early if the thumbnail is already known, failed, or if the asset size exceeds the configured limit. |
| `fullImageUrl(projectId: string, id: string): Promise<string>` | Method | Fetches the full-size object URL for an image asset, which the caller is responsible for revoking. |
| `clear(): void` | Method | Clears all cached thumbnails, known states, and the request queue, typically called when switching projects. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service maintains a concurrent queue (`queue`) limited by `CONCURRENCY`. The `pump` method manages this queue, launching `make` operations up to the concurrency limit. The `make` method fetches the asset content (either raw or pre-generated) and passes it to `scale`. The `scale` method uses `createImageBitmap` and the HTML Canvas API to resize the image to a fixed size (`THUMB_SIZE`), returning a new blob URL.
- **Side Effects:** Reads from the network/API via `AssetService` to fetch asset content. Mutates the internal state (`thumbs`, `known`, `failed`, `queue`, `running`). Interacts with the browser environment by creating and manipulating `document.createElement('canvas')` and generating `URL.createObjectURL`.
- **Error Handling:** If the `scale` operation fails for any reason, the asset ID and hash are added to the `failed` set, preventing future attempts for that specific asset/hash combination.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- None

**Module Dependencies:**
- **Standard/External:** `rxjs`
- **Internal:** [AssetService](/app/api/services/asset.service.md)
