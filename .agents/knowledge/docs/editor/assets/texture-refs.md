# TextureRefs (`src/editor/assets/texture-refs.ts`)

This file defines constants and utility methods for managing texture references within the editor, distinguishing between project assets and engine built-ins.

## Look here to
- How do I convert a project asset ID into the full URI format used in scenes?
- Where is the list of engine built-in textures defined for the texture picker?
- How can I check if an arbitrary asset object qualifies as a 2D texture?
- What is the correct way to extract the asset ID from a scene URI?
- How is the display name generated for a texture URI, especially for built-ins?

## Not here
- The actual loading mechanism for project assets (handled by EditorResourceLoader).
- The definition of the `omega-game-engine` built-in texture structures (imported from `omega-game-engine`).
- The translation keys used for 'none' (managed by `i18n/i18n.ts`).

## How it works
### Generating Asset URI
1. Call `TextureRefs.uri(assetId)` using the provided `assetId`.
2. The function prepends the constant `ASSET_URI_PREFIX` ('asset://') to the `assetId`.

### Extracting Asset ID from URI
1. Call `TextureRefs.assetId(uri)` with the input `uri`.
2. The function checks if `uri` starts with `ASSET_URI_PREFIX`.
3. If it matches, the prefix is sliced off and the remaining string is returned as the asset ID; otherwise, `null` is returned.

### Generating Display Name
1. Call `TextureRefs.displayName(uri)` with the input `uri`.
2. If `uri` is falsy or equals `MISSING_TEXTURE_URI`, it returns the translated string for 'none' via `tr('info.none')`.
3. If `uri` starts with `'builtin://'`, it returns the substring after that prefix.
4. Otherwise, it splits the URI by '/' and returns the last segment, or the whole URI if no '/' exists.

### Initializing Built-in Textures
1. The `BUILTIN_TEXTURES` array is constructed by mapping over predefined engine built-in URIs (`BuiltinTextures.white`, etc.).
2. For each URI, a `TextureChoice` object is created, using `TextureRefs.displayName(uri)` for the name and `BuiltinTextureUrls.of(uri)` for the optional `previewUrl`.

## Changing it
### Modifying Asset URI Structure
1. Change the value of `ASSET_URI_PREFIX` in `src/editor/assets/texture-refs.ts`.
2. Update any code that relies on parsing or constructing URIs using `TextureRefs.uri` or `TextureRefs.assetId` to match the new prefix.

### Adding a New Built-in Texture
1. Define the new texture URI using `omega-game-engine`'s definitions.
2. Add the new URI to the list passed to the `.map()` function when defining `BUILTIN_TEXTURES` in `src/editor/assets/texture-refs.ts`.

## Contracts & pitfalls
- `TextureRefs.assetId` returns `null` if the URI does not start with `asset://`, even if the URI is present.
- `TextureRefs.displayName` relies on the `tr` function from `i18n/i18n.ts` for fallback names; ensure translation keys are available.
- `TextureRefs.isTexture` relies on the `IMAGE_EXTENSIONS` list; adding a new supported format requires updating this constant.
- Project textures are expected to be loaded via `EditorResourceLoader` using JWTs; this file only handles URI formatting.

## Configuration
No configuration.
