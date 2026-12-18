# EditorResourceLoaderService (`src/editor/assets/editor-resource-loader.service.ts`)

This service implements the `ResourceLoader` interface to handle loading project assets (identified by `asset://<id>`) through the authenticated `AssetService`, while falling back to the engine's default loader for other resources.

## Look here to
- How to register this loader with the engine's `Resources` system
- Where to find the logic for loading text content from a project asset URI
- How to retrieve the preview URL for a texture URI in the UI
- What happens when an asset ID is present but no active project is loaded
- How to clear the temporary object URLs used for image previews

## Not here
- The implementation details of fetching raw asset content: handled by [app/api/services/asset.service.md].
- The current active project state: managed by [editor/core/editor-state.service.md].
- The definition of asset IDs from URIs: handled by `TextureRefs`.
- The mechanism for rendering textures: handled by `omega-game-engine` types like `LoadedImage`.

## How it works
### Registering the Loader
1. Call `register()`: This calls `Resources.setLoader(this)` to make `EditorResourceLoader` the active resource loader for the engine.

### Loading Project Text Content
1. Check URI: `TextureRefs.assetId(uri)` attempts to extract an `assetId`.
2. Fallback: If no `assetId` is found, `Resources.defaultLoader.loadText(uri)` is called.
3. Project Load: If an `assetId` exists, `download(assetId)` is called, which requires an active project ID from `editorState`.
4. Result: The resulting `Blob` is converted to text using `.text()`.

### Loading Project Binary Data
1. Check URI: `TextureRefs.assetId(uri)` attempts to extract an `assetId`.
2. Fallback: If no `assetId` is found, `Resources.defaultLoader.loadBinary!(uri)` is called.
3. Project Load: If an `assetId` exists, `download(assetId)` is called, which requires an active project ID from `editorState`.
4. Result: The resulting `Blob` is converted to an `ArrayBuffer` using `.arrayBuffer()`.

### Loading Project Images
1. Check URI: `TextureRefs.assetId(uri)` attempts to extract an `assetId`.
2. Fallback: If no `assetId` is found, `Resources.defaultLoader.loadImage(uri)` is called.
3. Project Load: If an `assetId` exists, `download(assetId)` is called to get a `Blob`.
4. Preview Handling: If the URI is not in `this.previews`, an object URL is created and stored in `this.previews`.
5. Result: `createImageBitmap(blob)` is called to return the `LoadedImage`.

### Generating Preview URL
1. Check URI: `TextureRefs.assetId(uri)` is checked first. If true, the stored preview URL is returned from `this.previews`.
2. Render Texture Check: If the URI is a `RenderTexture`, `null` is returned.
3. Built-in Check: If neither of the above, `BuiltinTextureUrls.of(uri)` is checked, otherwise the URI itself is returned.

## Changing it
### Modifying Project Asset Download Logic
1. Update `download(assetId)`: Change the logic inside `download` to use a different service method or authentication flow instead of `this.assetService.getRawAssetContent`.
2. Update Error Handling: Adjust the error message or thrown exception if the project ID cannot be found in `editorState`.

### Changing Image Preview Generation
1. Modify `loadImage(uri)`: Change how the `Blob` is handled after download, perhaps by using a different mechanism than `createImageBitmap` if the target rendering environment changes.
2. Update `previewUrl(uri)`: Adjust the logic to check for new types of URIs that should generate a preview URL.

## Contracts & pitfalls
- The `download` method strictly requires an active project ID to be present via `this.editorState.activeProject()?.id`, otherwise it throws an error referencing `tr('error.no_active_project', ...)`.
- The `loadImage` method relies on `URL.createObjectURL` for previews; this must be paired with calls to `clearPreviews()` to prevent memory leaks when the resource is no longer needed.
- `loadBinary` uses the non-null assertion operator (`!`) on `Resources.defaultLoader.loadBinary!(uri)`, implying that if `assetId` is missing, the default loader is guaranteed to return a value.
- `previewUrl` assumes that if a URI is not an asset ID and not a render texture, it should be treated as a built-in texture URL.

## Configuration
No configuration.
