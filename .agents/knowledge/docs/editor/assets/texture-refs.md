# TextureRefs (`src/editor/assets/texture-refs.ts`)

This file defines constants, interfaces, and utility methods for managing and identifying texture references used within the editor, distinguishing between project assets and engine built-ins.

## Look here to
- How do I convert an asset ID string into the full `asset://` URI format?
- Where is the logic to determine if an arbitrary asset object qualifies as a 2D texture?
- How should I generate a human-readable name from a texture URI, handling built-ins and missing textures?
- What is the specific MIME type used for dragging assets into the editor?
- Where are the default engine built-in texture URIs defined?

## Not here
- The definition of the `EditorResourceLoader` or JWT handling, which is responsible for downloading project textures.
- The full implementation of the internationalization scope (`scoped`) used for localized names.
- The definition of the `BuiltinTextures` or `BuiltinTextureUrls` objects from `omega-game-engine`.

## How it works
### Initializing Built-in Textures
1. The file initializes `BUILTIN_TEXTURES` by mapping over a list of engine built-in URIs (`BuiltinTextures.white`, etc.).
2. For each URI, it calls `TextureRefs.displayName(uri)` to get the name and uses `BuiltinTextureUrls.of(uri)` to determine the `previewUrl`.

### Converting Asset ID to URI
1. The static method `TextureRefs.uri(assetId)` prepends the constant `ASSET_URI_PREFIX` to the provided `assetId`.

### Extracting Asset ID from URI
1. The static method `TextureRefs.assetId(uri)` checks if the input `uri` starts with `ASSET_URI_PREFIX`; if so, it slices the prefix off to return the ID.

### Displaying Texture Name
1. The static method `TextureRefs.displayName(uri)` first checks for null/undefined input or if the URI matches `MISSING_TEXTURE_URI`, returning the localized 'none' string via `tr('info.none')`.
2. If the URI starts with `'builtin://'`, it returns the name segment after that prefix.
3. Otherwise, it splits the URI by `/` and returns the last segment, or the whole URI if no slashes exist.

## Changing it
### Modifying Asset URI Prefix
1. Change the value of `ASSET_URI_PREFIX` to alter how project assets are identified in scene data.
2. Update any code that consumes `TextureRefs.assetId` or `TextureRefs.uri` to be aware of the new prefix.

### Adding a New Built-in Texture
1. Add the new texture URI to the list used when constructing `BUILTIN_TEXTURES` (i.e., add it to the array passed to `.map()`).
2. Ensure the new texture has a corresponding entry in the `omega-game-engine` definitions.

## Contracts & pitfalls
- `TextureRefs.isTexture` relies on `IMAGE_EXTENSIONS` containing all valid 2D texture extensions; adding new formats requires updating this array.
- `TextureRefs.displayName` assumes that if a URI starts with `builtin://`, the segment following it is the correct display name.
- Project assets are expected to be loaded via `EditorResourceLoader` using JWTs; this file only handles URI formatting, not loading.

## Configuration
No configuration.
