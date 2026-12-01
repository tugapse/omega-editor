## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| FileNode, ContextMenuAction | [editor/components/file-explorer/file-explorer.model.ts](/editor/components/file-explorer/file-explorer.model.ts) |

This file defines the core data structures used to represent file system entities and user interactions within the file explorer component. Specifically, it establishes the `FileNode` interface to model files and directories recursively, and the `ContextMenuAction` interface to structure actions available in context menus.

These interfaces serve as the foundational data contract for the file explorer feature. They allow other parts of the application, such as the UI rendering logic or state management systems, to reliably interact with file system data and user command definitions without needing to know the underlying implementation details of how the data is retrieved or processed.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `FileNode` | Interface | Represents a single item in the file system tree, containing metadata like name, path, and optional size/extension. Can contain a `children` array of other `FileNode`s if it is a directory. |
| `ContextMenuAction` | Interface | Defines a single actionable item within a context menu, specifying its unique ID, display label, and optional icon identifier. |

## 3. Implementation Details & Side Effects
Structural definitions only; no complex logic or side effects.

## 4. Dependencies & Configuration
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** None