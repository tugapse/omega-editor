## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| FileExplorerComponent | [editor/components/file-explorer/file-explorer.component.ts](/editor/components/file-explorer/file-explorer.component.ts) |

This component is responsible for rendering the file system tree view within the editor interface. Its primary duty is to display the current directory structure, allowing users to navigate between files and folders, and to provide context menus for file operations. It manages the state of the currently selected file and the visibility of the context menu.

Architecturally, `FileExplorerComponent` acts as a primary UI component that interacts heavily with the application's state management and file system abstraction layer. It consumes the directory listing stream from [FileSystemService](/editor/components/file-explorer/file-system.service.md) and emits events, such as `fileContentRequested`, to trigger content loading in other parts of the application.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `fileContentRequested` | EventEmitter<Observable<string>> | Emitted when a file node is clicked, carrying an Observable stream of the file's content. |
| `activeFile` | FileNode \| null | Holds the currently selected file node object. |
| `contextMenuState` | signal<ContextMenuState> | A signal holding the current state of the context menu, including visibility and position. |
| `onNodeClick(node: FileNode): void` | Method | Handles user clicks on a file node, setting the active file and requesting its content if it is a file. |
| `onNodeDoubleClick(node: FileNode): void` | Method | Handles double-clicks on a directory node, navigating the file system view to that directory. |
| `onContextMenu(event: MouseEvent, node: FileNode): void` | Method | Displays the context menu at the specified coordinates for the given node. |
| `handleContextMenuAction(event: { action: ContextMenuAction; node: FileNode }): void` | Method | Executes an action selected from the context menu, logging the action and node. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component subscribes to `fileSystemService.currentDirectory$` to maintain the directory listing state. User interactions trigger specific handlers: file clicks request content via an emitted Observable, and directory double-clicks trigger navigation via `fileSystemService.navigateToDirectory`. Context menu state is managed using Angular Signals.
- **Side Effects:** Interacts with the filesystem abstraction layer via `FileSystemService` to fetch content and navigate directories. It also emits events (`fileContentRequested`) that propagate state changes outside the component boundary.
- **Error Handling:** No explicit error handling (try/catch blocks) is present in the provided logic.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `@angular/common`, `rxjs`
- **Internal:** [FileSystemService](/editor/components/file-explorer/file-system.service.md), [FileNode](/editor/components/file-explorer/file-explorer.model.md), [ContextMenuAction](/editor/components/file-explorer/file-explorer.model.md), [ContextMenuComponent](/editor/components/context-menu/context-menu.component.md)