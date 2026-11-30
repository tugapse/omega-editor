## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AssetIcons | [src/editor/components/asset-explorer/icons.ts](/src/editor/components/asset-explorer/icons.ts) |

This component defines a static mapping object, `AssetIcons`, which serves as a centralized registry for icon identifiers used throughout the asset explorer interface. Its primary responsibility is to associate abstract asset types (like 'file', 'folder', 'image') with specific visual representations, in this case, Font Awesome class names (e.g., 'fa-file').

This object functions as a configuration utility within the UI layer. It provides a consistent, single source of truth for icon lookups, preventing scattered hardcoding of icon names across various presentation components, such as those found in [src/editor/components/asset-explorer/asset-explorer.md](/src/editor/components/asset-explorer/asset-explorer.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| AssetIcons | Object | A constant map where keys are asset type strings and values are the corresponding icon class strings. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes a constant object literal, `AssetIcons`, assigning specific string values to predefined string keys representing asset types.
- **Side Effects:** None.
- **Error Handling:** None.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None.
- **Internal:** None.