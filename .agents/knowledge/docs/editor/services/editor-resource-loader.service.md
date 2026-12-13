# EditorResourceLoaderService (`src/editor/services/editor-resource-loader.service.ts`)

This service implements the `ResourceLoader` interface to manage how the game engine loads project assets, differentiating between standard engine loading and authenticated project asset downloading.

## Look here to
- How to register this loader with the engine's `Resources` system
- How to download project assets (`asset://<id>`) for text, binary, or image loading
- Where to find the preview URL for a texture URI, especially for project images
- How to ensure preview URLs are cleaned up when the editor state changes

## Not here
- The definition of `ResourceLoader` interface: see `omega-game-engine` types.
- The logic for fetching raw asset content: handled by `AssetService` ([app/api/services/asset.service.md]).
- The mechanism for internationalization: handled by `scoped` function ([i18n/i18n.md]).

## How it works
### Registering the Loader
1. Call `register()` to set `this` instance as the active loader for `Resources`.

### Loading Project Text
1. Check if the input `uri` can be resolved to an `assetId` using `assetIdFromUri(uri)`.
2. If no `assetId` is found, delegate to `Resources.defaultLoader.loadText(uri)`.
3. If an `assetId` is found, call `download(assetId)` to get the `Blob`, then call `.text()` on the result.

### Loading Project Binary
1. Check if the input `uri` can be resolved to an `assetId` using `assetIdFromUri(uri)`.
2. If no `assetId` is found, delegate to `Resources.defaultLoader.loadBinary!(uri)`.
3. If an `assetId` is found, call `download(assetId)` to get the `Blob`, then call `.arrayBuffer()` on the result.

### Loading Project Image
1. Check if the input `uri` can be resolved to an `assetId` using `assetIdFromUri(uri)`.
2. If no `assetId` is found, delegate to `Resources.defaultLoader.loadImage(uri)`.
3. If an `assetId` is found, call `download(assetId)` to get the `Blob`.
4. Check if the `uri` is already in `this.previews`; if not, create an Object URL using `URL.createObjectURL(blob)` and store it in `this.previews`.
5. Return `createImageBitmap(blob)`.

### Generating Preview URL
1. If `uri` is null/undefined, return null.
2. If `assetIdFromUri(uri)` succeeds, return the stored preview URL from `this.previews` or null.
3. If `isRenderTextureUri(uri)` is true, return null.
4. Otherwise, return `builtinTextureUrl(uri)` or the original `uri`.

### Downloading Asset Content (Internal)
1. Retrieve the `projectId` from `this.editorState.activeProject()`. If no project is active, throw an error using the localized message.
2. Call `this.assetService.getRawAssetContent(projectId, assetId)` and await the result, which is a `Blob`.

## Changing it
### Modifying Project Asset Download Logic
1. Update the logic within `download(assetId)` if the required authentication or project context changes.
2. Ensure that if `this.editorState.activeProject()` returns null, the error thrown matches the expected error contract for the caller.

### Changing Image Preview Generation
1. Modify `previewUrl(uri)` to handle new types of URIs that should generate a preview URL.
2. If a new URI type is added, ensure `assetIdFromUri` correctly identifies it or that the fallback logic is appropriate.

## Contracts & pitfalls
- The `download` method strictly requires an active project ID from `EditorStateService`. Failure to have an active project results in an error.
- Project assets are always referenced by `asset://<id>`, never by a direct URL or token.
- Preview URLs generated via `URL.createObjectURL` must be explicitly released by calling `clearPreviews()` when the associated resource is no longer needed.
- The `loadImage` method relies on `createImageBitmap` being available in the execution environment.

## Configuration
No configuration.
