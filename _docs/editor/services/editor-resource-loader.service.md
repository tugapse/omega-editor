## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| EditorResourceLoader | [src/editor/services/editor-resource-loader.service.ts](/src/editor/services/editor-resource-loader.service.ts) |

This component is responsible for managing how the game engine loads various types of resources within the editor environment. It specifically handles project assets, which are referenced internally using `asset://<id>`. Because these project files are protected by JWT authentication, this loader intercepts requests to fetch content—text, binary data, and images—by routing them through the authenticated `AssetService`.

As a service, it acts as the bridge between the engine's resource loading mechanism (implementing `ResourceLoader`) and the application's backend data layer. It integrates with the [EditorStateService](/src/editor/services/editor-state.service.ts) to determine the active project context and uses the [AssetService](/src/app/api/services/asset.service.ts) to perform authenticated downloads.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| EditorResourceLoader | Class | Implements `ResourceLoader` to override default resource loading behavior for project assets. |
| register() | Method | Registers this loader instance with the engine's `Resources` system, making it active. |
| loadText(uri: string): Promise<string> | Method | Loads text content from a URI, falling back to the default loader if the URI is not a recognized asset ID. |
| loadBinary(uri: string): Promise<ArrayBuffer> | Method | Loads binary content from a URI, falling back to the default loader if the URI is not a recognized asset ID. |
| loadImage(uri: string): Promise<LoadedImage> | Method | Loads an image from a URI. If it's a project asset, it downloads the blob and creates an `ImageBitmap` for GPU use, caching the preview URL. |
| previewUrl(uri: string | null | undefined): string | null | Returns a URL suitable for an `<img>` tag. For project assets, it returns a cached object URL; for built-in textures, it returns the engine's built-in URL. |
| clearPreviews() | Method | Revokes all object URLs stored in the internal `previews` map, releasing associated memory resources. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The loader checks if a provided URI can be resolved to an `assetId` using `assetIdFromUri`. If successful, it calls the private `download` method, which uses `firstValueFrom` on the `AssetService` to fetch the raw content. For images, it specifically caches the resulting `Blob` as a temporary object URL for UI previews before converting it to an `ImageBitmap`.
- **Side Effects:** Interacts with the network via `AssetService.getRawAssetContent` to download project assets. Mutates internal state via the `previews` Map. Calls `URL.createObjectURL` and `URL.revokeObjectURL` to manage browser memory for previews.
- **Error Handling:** The private `download` method explicitly throws an `Error` if `editorState.activeProject()` does not return an active project, preventing asset loading attempts without a defined context.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`, `omega-game-engine`
- **Internal:** [AssetService](/src/app/api/services/asset.service.ts), [EditorStateService](/src/editor/services/editor-state.service.ts), [Resources](/omega-game-engine)