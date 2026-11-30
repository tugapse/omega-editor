## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| Texture References | [src/editor/scene/texture-refs.ts](/src/editor/scene/texture-refs.ts) |

This component centralizes constants, interfaces, and utility functions related to managing texture references within the editor environment. It defines how assets are referenced, distinguishing between project-specific assets (loaded via `asset://`), engine built-ins (loaded via `builtin://`), and render targets. Its primary responsibility is providing a standardized, type-safe mechanism for handling texture URIs throughout the editor's scene management.

This file acts as a core utility and data model definition layer for asset handling. It supports the editor's resource loading pipeline by providing conversion functions like `toAssetUri` and `assetIdFromUri`. It integrates with the engine's built-in texture definitions, allowing components that interact with visual assets to correctly interpret and display texture references, fitting into the editor's asset management service layer.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ASSET_URI_PREFIX` | Constant | The string prefix used to denote project assets in URIs (`asset://`). |
| `OMEGA_ASSET_DRAG_TYPE` | Constant | The MIME type used when dragging an asset into the editor. |
| `MISSING_TEXTURE_URI` | Constant | The URI representing a missing or null texture slot. |
| `DraggedAsset` | Interface | Defines the structure for an asset object when dragged into the editor, containing `id`, `name`, and `type`. |
| `TextureChoice` | Interface | Defines a selectable texture, containing its `uri`, display `name`, and optional `previewUrl`. |
| `toAssetUri` | Function | Converts a raw asset ID string into a full, project-specific asset URI. |
| `assetIdFromUri` | Function | Extracts the asset ID from a given URI string, returning `null` if the URI is not a project asset URI. |
| `isTextureAsset` | Function | Determines if a given asset object qualifies as a 2D texture based on its type, MIME type, or filename extensions. |
| `BUILTIN_TEXTURES` | Constant | An array of `TextureChoice` objects representing all available engine-provided textures (white, black, normal). |
| `textureDisplayName` | Function | Generates a human-readable name for a texture URI, extracting the built-in name or the last path segment. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component implements URI parsing and construction functions (`toAssetUri`, `assetIdFromUri`) based on defined prefixes. It iterates over engine built-ins to construct the `BUILTIN_TEXTURES` array, mapping raw URIs to displayable `TextureChoice` objects. The `isTextureAsset` function performs a multi-criteria check against asset metadata.
- **Side Effects:** None. The code is purely functional and declarative, dealing only with string manipulation and data structure definitions.
- **Error Handling:** `assetIdFromUri` handles `undefined`, `null`, and non-matching URI strings by returning `null`. `textureDisplayName` handles null or empty URIs by returning 'None'.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** `omega-game-engine`