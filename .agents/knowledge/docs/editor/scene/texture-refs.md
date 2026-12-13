# Texture References (`src/editor/scene/texture-refs.ts`)

This file defines constants and utility functions for managing texture references within the editor, distinguishing between project assets and engine built-ins.

## Look here to
- How do I construct the URI for a project asset ID?
- What is the specific MIME type used for dragging assets into the editor?
- How can I determine if a given asset object qualifies as a 2D texture?
- Where is the list of default engine textures defined?
- How do I extract the asset ID from a texture URI?

## Not here
- The definition of the `EditorResourceLoader` or JWT download mechanism ([editor/scene/texture-refs.ts](/editor/scene/texture-refs.md)).
- The full list of built-in texture URIs or their corresponding URLs ([omega-game-engine]).
- The translation keys used for displaying texture names ([i18n/i18n.md]).

## How it works
### Building BUILTIN_TEXTURES
1. The code maps over the URIs provided by `BuiltinTextures` (white, black, normal).
2. For each URI, it creates a `TextureChoice` object using the URI, a display name derived from `textureDisplayName`, and a preview URL derived from `builtinTextureUrl`.

### Resolving Texture Display Name
1. `textureDisplayName` checks if the URI is null/undefined or matches `MISSING_TEXTURE_URI`, returning the translation for "none" if true.
2. If the URI starts with `builtin://`, it returns the name segment after the prefix.
3. Otherwise, it returns the last segment of the URI path, or the whole URI if no path segments exist.

## Changing it
### Adding a new engine built-in texture
1. Update the `BuiltinTextures` enum (in `omega-game-engine`) with the new texture URI.
2. Add the new URI to the array initialization within `BUILTIN_TEXTURES` in this file.

### Changing the definition of a valid texture type
1. Modify the `IMAGE_EXTENSIONS` array to include new file extensions.
2. Update the logic within `isTextureAsset` if new asset types need to be explicitly recognized beyond MIME type checks.

## Contracts & pitfalls
- Project textures must be referenced using the `asset://<assetId>` format.
- Engine built-in textures are always available and are referenced using `builtin://<name>`.
- `textureDisplayName` relies on the URI structure: `builtin://` prefix takes precedence over path segment extraction.
- `isTextureAsset` relies on the presence of `assetType`, `type`, or `mimeType` fields on the input asset object.

## Configuration
No configuration.
