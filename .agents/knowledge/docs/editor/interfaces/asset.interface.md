## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| IAsset | [editor/interfaces/asset.interface.ts](/editor/interfaces/asset.interface.ts) |

This interface defines the structural contract for any asset managed within the editor system. It mandates core properties such as a unique identifier (`id`), a display name (`name`), and a path representation (`virtualPath`). It also specifies the asset's type, which can be a file, a folder, or a custom string type.

This component serves as a foundational data model within the application's structure. It is used across various parts of the system, likely by components responsible for file system navigation, project state management, and rendering the asset tree, such as those defined in [editor/interfaces/asset.interface.md](/editor/interfaces/asset.interface.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| IAsset | Interface | Defines the structure for an asset, including ID, name, virtual path, type, project ID, and optional children. |

## 3. Implementation Details & Side Effects
Structural definitions only; no complex logic or side effects.

## 4. Dependencies & Configuration
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** None
