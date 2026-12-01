## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| EditorResourceLoader | [src/editor/services/editor-resource-loader.service.ts](/src/editor/services/editor-resource-loader.service.ts) |

This component is responsible for managing how the game engine loads various types of resources within the editor environment. Its primary responsibility is to intercept resource loading requests, specifically those pointing to project assets (`asset://<id>`), and handle them through an authenticated API layer rather than the engine's default loader. This ensures that project files, which are protected by a JWT, are downloaded correctly as text, image bitmaps, or raw bytes.

It functions as a specialized resource loader implementation that plugs into the engine's `Resources` system. It acts as a bridge between the engine's resource request pipeline and the application's backend services, specifically utilizing the [AssetService](/src/app/api/services/asset.service.md) to fetch content based on an active project context provided by the [EditorStateService](/src/editor/services/editor-state.service.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| EditorResourceLoader | Class | Implements the `ResourceLoader` interface to override default resource loading behavior for project assets. |
| register() | Method | Registers this loader instance with the engine's `Resources` system, making it active for resource loading. |
| loadText(uri: string): Promise<string> | Method | Loads text content from a URI. If the URI is a project asset, it fetches the content via the API; otherwise, it uses the default loader. |
| loadBinary(uri: string): Promise<ArrayBuffer> | Method | Loads binary data from a URI. If the URI is a project asset, it fetches the content via the API; otherwise, it uses the default loader. |
| loadImage(uri: string): Promise<LoadedImage> | Method | Loads image data from a URI. If the URI is a project asset, it downloads the blob and converts it to an `ImageBitmap`, caching the resulting Object URL for UI previews. |
| previewUrl(uri: string | null | undefined): string | null | Returns a URL suitable for displaying a texture in an `<img`> tag. It returns a cached Object URL for project images or the built-in texture URL for engine assets. |
| clearPreviews(): void | Method | Revokes all Object URLs held in the internal `previews` map, releasing associated memory resources. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The loader checks if a provided URI corresponds to an asset ID using `assetIdFromUri`. If an ID is found, it calls the private `download` method, which retrieves the asset content from the [AssetService](/src/app/api/services/asset.service.md) using the currently active project ID from the [EditorStateService](/src/editor/services/editor-state.service.md). For images, it additionally manages a cache of Object URLs for UI previews.
- **Side Effects:** Interacts with the network via `this.assetService.getRawAssetContent` to download project assets. It also mutates external state by setting the loader via `Resources.setLoader(this)` and manages browser memory by creating and revoking Object URLs.
- **Error Handling:** The `download` method explicitly throws an `Error` if `this.editorState.activeProject()?.id` is null, indicating no active project context exists for the requested asset.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`, `omega-game-engine`
- **Internal:** [AssetService](/src/app/api/services/asset.service.md), [EditorStateService](/src/editor/services/editor-state.service.md), [Resources](/omega-game-engine)