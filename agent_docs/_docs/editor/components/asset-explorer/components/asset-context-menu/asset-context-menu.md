## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **AssetContextMenuComponent** | [editor/components/asset-explorer/components/asset-context-menu/asset-context-menu.ts](/editor/components/asset-explorer/components/asset-context-menu/asset-context-menu.ts) |

This component is responsible for rendering and managing the context menu that appears when a user interacts with an asset within the editor interface. Its primary function is to expose actions related to a specific asset, such as renaming or deleting it, based on the configuration provided to it.

It serves as a presentation layer UI component within the editor's asset explorer subsystem. It consumes asset data via an input configuration and emits events (`rename`, `delete`) to notify parent components, such as the [AssetExplorerComponent](/editor/components/asset-explorer/asset-explorer.md), allowing higher-level logic to execute the requested changes on the asset model.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `config()` | Input Function | Required input providing visibility state, screen coordinates (x, y), and the target asset node (`IAsset | null`). |
| `rename` | Output Event | Emits the new name (`string`) when the user selects the rename action. |
| `delete` | Output Event | Emits the deleted asset instance (`IAsset`) when the user confirms deletion. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component exposes two methods, `onRename` and `onDelete`. `onRename` prompts the user for a new name using the browser's `prompt` function and emits the result if provided. `onDelete` uses the browser's `confirm` function to verify deletion, emitting the target asset if confirmation is affirmative.
- **Side Effects:** Interacts with the browser's native dialogs (`prompt` and `confirm`).
- **Error Handling:** `onRename` checks if `targetNode` is null before attempting to prompt. `onDelete` checks if `targetNode` is present and only emits if the confirmation dialog returns true.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** [IAsset](/editor/interfaces/asset.interface.md)