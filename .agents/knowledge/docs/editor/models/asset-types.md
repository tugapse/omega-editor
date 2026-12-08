## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| EngineAssetType | [editor/models/asset-types.ts](/editor/models/asset-types.ts) |

This component defines a strongly typed enumeration, `EngineAssetType`, which serves as a canonical list of all recognized asset types within the engine system. It provides a fixed set of string identifiers for various digital resources that the engine must manage, such as textures, materials, and scenes.

This enum acts as a fundamental data type used across the application to categorize and handle different types of loaded assets. It is a core data model component, referenced by services responsible for asset loading and resource management, such as those potentially found in [asset_manager](/path/to/asset_manager.md) or [scene_loader](/path/to/scene_loader.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| EngineAssetType | Enum | Defines the set of recognized asset types used throughout the engine. |

## 3. Implementation Details & Side Effects
Structural definitions only; no complex logic or side effects.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** None
