## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| Texture References | [editor/scene/texture-refs.ts](/editor/scene/texture-refs.ts) |

This component defines the constants, interfaces, and utility functions necessary for managing texture references within the editor environment. Its primary responsibility is to standardize how textures are identified, whether they are project-specific assets loaded from storage or predefined engine built-ins. It provides mechanisms to convert between asset IDs and their corresponding URI formats used within scene data.

This module acts as a core utility layer for texture handling, bridging the gap between abstract asset IDs and concrete resource paths. It integrates with engine-specific definitions found in `omega-game-engine` to provide access to built-in textures and defines the structure for assets being dragged into the editor, ensuring consistency across scene serialization and UI interaction.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `ASSET_URI_PREFIX` | Constant | The string prefix used to denote project assets (`asset://`). |
| `OMEGA_ASSET_DRAG_TYPE` | Constant | The MIME type used to identify assets during drag-and-drop operations. |
| `MISSING_TEXTURE_URI` | Constant | The URI representing a missing or null texture slot. |
| `DraggedAsset` | Interface | Defines the structure for an asset object carried during a drag operation, containing `id`, `name`, and `type`. |
| `TextureChoice` | Interface | Defines the structure for a selectable texture, including its `uri`, display `name`, and optional `previewUrl`. |
| `toAssetUri` | Function | Converts a given `assetId` string into its full asset URI format. |
| `assetIdFromUri` | Function | Extracts the asset ID from a provided URI string, returning `null` if the URI does not match the asset prefix. |
| `isTextureAsset` | Function | Determines if a given asset object qualifies as a 2D texture based on its type, assetType, or file extension. |
| `BUILTIN_TEXTURES` | Constant | An array containing `TextureChoice` objects for all engine-provided built-in textures. |
| `textureDisplayName` | Function | Generates a human-readable name for a texture URI, either using the built-in name or the last path segment. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The module relies on string manipulation (prefix checking, slicing, splitting) to parse and construct URIs. The `isTextureAsset` function performs type checking against predefined lists of image extensions and types. The `BUILTIN_TEXTURES` array is constructed by mapping engine-provided URIs to the `TextureChoice` interface.
- **Side Effects:** None. The component is purely functional and deals only with in-memory data structures and string constants.
- **Error Handling:** `assetIdFromUri` handles null, undefined, or non-prefixed URIs by returning `null`. `textureDisplayName` handles null/undefined URIs by returning 'None'.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `omega-game-engine`
- **Internal:** None
