## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **AssetCreateMenuComponent** | [editor/components/asset-explorer/components/asset-create-menu/asset-create-menu.ts](/editor/components/asset-explorer/components/asset-create-menu/asset-create-menu.ts) |

This component is responsible for dynamically generating a hierarchical menu structure representing available asset types within the project. It scans metadata provided by `ObjectInstanciator.getMetadata()` and filters out specific, predefined types to build a navigable tree structure that users can interact with to create new assets.

Architecturally, this component functions as a presentation layer element within the asset explorer UI. It consumes data via `AssetsExplorerService` and exposes an output event (`create`) which signals the parent component when a user selects an action, allowing the application to proceed with asset creation.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `IMenuAction` | Interface | Defines the structure for a menu item, including a label, optional icon, action string, and optional children. |
| `AssetCreateMenuComponent` | Class | Angular component responsible for rendering the asset creation menu. |
| `create` | Output | Emits a string action identifier when a menu action is triggered. |
| `handleAction` | Method | Stops event propagation and emits the `create` event if an action string is provided. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component initializes by calling `ngAfterViewInit`. It filters metadata from `ObjectInstanciator.getMetadata()` to exclude specific types. It then transforms this flat data into a nested tree structure using `buildAssetTree`. This tree construction involves ensuring parent folders exist recursively (`ensureFolder`) and then populating the nodes with asset items, followed by a recursive sort operation (`sortChildren`) to order folders before files alphabetically.
- **Side Effects:** Logs data to the console (`console.log`) during initialization.
- **Error Handling:** The `ensureFolder` helper uses recursion and a `Map` (`nodeMap`) to prevent infinite loops or duplicate node creation when building the path structure.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/common`
- **Internal:** [AssetsExplorerService](/editor/components/asset-explorer/components/assets-explorer.service.md), [IAsset](/editor/interfaces/asset.interface.md)