## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| FileNode, ContextMenuAction | [editor/components/file-explorer/file-explorer.model.ts](/editor/components/file-explorer/file-explorer.model.ts) |

This file defines the core data structures necessary for representing file system entities and user interactions within the file explorer component. Specifically, it establishes the `FileNode` interface to model files and directories recursively, and the `ContextMenuAction` interface to structure actions available in context menus.

These interfaces serve as the foundational data contract for the file explorer feature. They decouple the data representation from the UI logic, allowing components like the main file explorer view or state management layers to reliably handle file hierarchy data and menu commands without needing to know the internal rendering details.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `FileNode` | Interface | Represents a single entry in the file system tree. Contains metadata like name, path, type, and optional size/extension. Can contain a `children` array of other `FileNode`s if it is a directory. |
| `ContextMenuAction` | Interface | Defines a discrete action that can be triggered from a context menu. Includes a unique ID, a display label, and an optional icon identifier. |

## 3. Implementation Details & Side Effects
Structural definitions only; no complex logic or side effects.

## 4. Dependencies & Configuration
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** None
- **Internal:** None