## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| **FileExplorerComponent** | [editor/components/file-explorer/file-explorer.component.ts](/editor/components/file-explorer/file-explorer.component.ts) |

This component is responsible for rendering the navigational structure of the file system within the editor interface. It displays a tree-like view of directories and files, allowing users to browse the project structure, select files for editing, and interact with nodes via context menus.

It acts as a primary UI component that interfaces with the file system abstraction layer provided by [FileSystemService](/editor/components/file-explorer/file-system.service.md). It manages the state of the currently viewed directory and the visibility/position of the context menu, coordinating user actions to trigger file content loading or directory navigation.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `fileContentRequested` | EventEmitter | Emits an Observable containing the content string when a file node is clicked, signaling the parent component to load the content. |
| `contextMenuState` | Signal<ContextMenuState> | A signal holding the current state of the context menu, including visibility, position, and the target node. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component subscribes to `fileSystemService.currentDirectory$` to maintain the `directoryListing$`. User interactions trigger specific handlers: clicking a file sets `activeFile` and emits the content request; double-clicking a directory triggers navigation via `fileSystemService.navigateToDirectory`; and right-clicking updates the `contextMenuState`.
- **Side Effects:** Interacts with the filesystem via `FileSystemService` to fetch directory listings and file contents. It also emits events (`fileContentRequested`) to communicate state changes upstream.
- **Error Handling:** No explicit error handling (try/catch blocks) is present in the component logic; errors from the injected services would propagate through the RxJS streams.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/common`, `rxjs`
- **Internal:** [FileSystemService](/editor/components/file-explorer/file-system.service.md), [FileNode](/editor/components/file-explorer/file-explorer.model.md), [ContextMenuComponent](/editor/components/context-menu/context-menu.component.md)