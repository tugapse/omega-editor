## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| EditorResourceLoader | [editor/services/editor-resource-loader.service.ts](/editor/services/editor-resource-loader.service.ts) |

This component is responsible for managing how the game engine loads resources within the editor environment. Its primary function is to intercept resource loading requests, particularly those referencing project assets (identified by `asset://<id>`), and handle them using authenticated API calls via `AssetService`. This ensures that project files, which are secured by JWTs, are downloaded correctly—text as text, images as `ImageBitmap`s, and models as raw bytes.

This service acts as a specialized `ResourceLoader` implementation for the engine. It integrates the project's asset management layer (`app/api/services/asset.service.md`) with the editor's state management (`./editor-state.service.ts`). It provides a mechanism to serve local previews for UI display while maintaining the engine's standard loading behavior for non-project resources.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `register()` | Method | Registers this loader instance with the engine's `Resources` system, making it the active loader. |
| `loadText(uri: string): Promise<string>` | Method | Loads text content from a URI. If the URI points to a project asset, it downloads it via the API; otherwise, it uses the default loader. |
| `loadBinary(uri: string): Promise<ArrayBuffer>` | Method | Loads binary data from a URI. If the URI points to a project asset, it downloads it via the API; otherwise, it uses the default loader. |
| `loadImage(uri: string): Promise<LoadedImage>` | Method | Loads image data from a URI. If the URI points to a project asset, it downloads the blob, creates a preview URL, and returns an `ImageBitmap`. |
| `previewUrl(uri: string | null | undefined): string | null` | Method | Returns a URL suitable for an `<img>` tag. This is either a generated preview URL for a project image or the built-in texture URL if it's not a project asset. |
| `clearPreviews()` | Method | Revokes all object URLs created for image previews, freeing up memory. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service checks if a provided URI can be resolved to an asset ID using `assetIdFromUri`. If an ID exists, it calls the private `download` method, which fetches the raw asset content from the active project ID via `AssetService`. For images, it caches the generated `URL.createObjectURL` for UI previews.
- **Side Effects:** Reads from the network via `AssetService.getRawAssetContent` and creates/revokes object URLs in memory (`URL.createObjectURL`/`URL.revokeObjectURL`).
- **Error Handling:** Throws an `Error` if `editorState.activeProject()?.id` is unavailable when attempting to download an asset.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`, `omega-game-engine`
- **Internal:** [app/api/services/asset.service.md](/app/api/services/asset.service.md), [editor/services/editor-state.service.ts](/editor/services/editor-state.service.ts)
