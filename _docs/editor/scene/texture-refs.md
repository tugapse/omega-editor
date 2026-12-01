## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| Texture References | [src/editor/scene/texture-refs.ts](/src/editor/scene/texture-refs.ts) |

This component defines the constants, interfaces, and utility functions necessary for managing texture references within the editor environment. It standardizes how textures are identified, whether they originate from project assets (loaded via `asset://`), engine built-ins (`builtin://`), or runtime resources (`rendertexture://`). Its primary responsibility is to provide a consistent abstraction layer for texture URIs across the editor's workflow.

This module functions as a core utility and data model definition layer for scene editing. It supports the loading mechanism by defining asset URI prefixes and provides helpers like `isTextureAsset` to validate asset types. It interfaces with the engine's built-in texture definitions via imports from `omega-game-engine`.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ASSET_URI_PREFIX` | Constant | The string prefix used to denote project assets (`asset://`). |
| `OMEGA_ASSET_DRAG_TYPE` | Constant | The MIME type used when dragging an asset into the editor. |
| `MISSING_TEXTURE_URI` | Constant | The URI representing a missing or null texture slot. |
| `DraggedAsset` | Interface | Defines the structure for an asset object carried during a drag-and-drop operation, containing `id`, `name`, and `type`. |
| `TextureChoice` | Interface | Defines a selectable texture option, including its `uri`, display `name`, and optional `previewUrl`. |
| `toAssetUri` | Function | Converts a raw asset ID string into its full `asset://` URI format. |
| `assetIdFromUri` | Function | Extracts the asset ID from a given URI string if it starts with `asset://`. |
| `isTextureAsset` | Function | Determines if a given asset object qualifies as a 2D texture based on its type, mime type, or file extension. |
| `BUILTIN_TEXTURES` | Constant | An array of `TextureChoice` objects representing all available engine built-in textures. |
| `textureDisplayName` | Function | Generates a human-readable name for a texture URI, extracting the name from built-in prefixes or the last path segment. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The module implements URI parsing and generation utilities. `isTextureAsset` performs type checking against predefined image extensions and asset types. `BUILTIN_TEXTURES` is constructed by mapping engine-provided built-in URIs to the `TextureChoice` structure, utilizing `textureDisplayName` and `builtinTextureUrl` for metadata enrichment.
- **Side Effects:** None. The code performs static data definition, string manipulation, and array mapping.
- **Error Handling:** `assetIdFromUri` gracefully handles `null`, `undefined`, or non-prefixed URIs by returning `null`. `textureDisplayName` handles null/undefined input by returning 'None'.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** `omega-game-engine`