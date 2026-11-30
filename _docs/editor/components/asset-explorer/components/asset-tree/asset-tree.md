## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| AssetTreeComponent | [editor/components/asset-explorer/components/asset-tree/asset-tree.ts](/editor/components/asset-explorer/components/asset-tree/asset-tree.ts) |

This component is responsible for rendering a hierarchical, navigable tree structure representing assets within the editor environment. It manages the display state of the asset hierarchy, allowing users to view and interact with the asset data provided to it. Its primary function is to visualize the structure defined by the `IAsset` interface.

Architecturally, `AssetTreeComponent` serves as a presentation layer UI component. It consumes asset data via inputs (`treeData`, `expandedNodes`, `selectedNodeId`) and emits events (`nodeClick`, `contextMenu`) to notify parent components about user interactions, fitting into the view layer of the application structure.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `treeData` | Input<IAsset \| null> | The root data structure of the asset tree to be displayed. |
| `expandedNodes` | Input<Set<string>> | A set defining which nodes in the tree are currently expanded. |
| `selectedNodeId` | Input<string \| null> | The ID of the currently selected node within the tree. |
| `nodeClick` | Output<IAsset> | Emitted when a user clicks on a specific asset node. |
| `contextMenu` | Output<{ e: MouseEvent; node: IAsset }> | Emitted when a user triggers a context menu action on a node. |
| `isExpanded` | Function | Determines if a given `IAsset` node is currently expanded based on the `expandedNodes` input. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component relies on Angular's input/output mechanism to manage state externally. The `isExpanded` method checks the provided `expandedNodes` Set against the node's ID (or name if ID is missing) to determine visibility state.
- **Side Effects:** None. The component is purely declarative, receiving data via inputs and emitting events via outputs.
- **Error Handling:** None explicitly implemented; relies on Angular's change detection and input validation.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/common`, `@angular/core`
- **Internal:** [IAsset](/editor/interfaces/asset.interface.md), [Icon](/src/app/components/icon/icon.md), [AssetIcons](/editor/components/asset-explorer/components/asset-tree/icons.md)