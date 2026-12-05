## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| FileExplorerComponent | [editor/components/file-explorer/file-explorer.component.ts](/editor/components/file-explorer/file-explorer.component.ts) |

This component is responsible for rendering the file system structure within the application interface, allowing users to navigate directories and interact with individual files. Its primary responsibility is to display the current directory listing, manage user interactions like clicks and context menu activations, and signal when a file's content needs to be loaded.

It functions as a primary view component within the application's file management subsystem. It relies on the [FileSystemService](/editor/components/file-explorer/file-system.service.md) to fetch directory data and file contents, and it communicates user intent (like content requests) to parent components via the `fileContentRequested` output event.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `fileContentRequested` | EventEmitter | Emits an Observable<string> when a file node is clicked, signaling the need to load its content. |
| `directoryListing$` | Observable<FileNode[]> | An observable stream providing the current list of file nodes in the active directory. |
| `activeFile` | FileNode \| null | Holds the currently selected file node. |
| `contextMenuState` | signal<ContextMenuState> | A signal managing the visibility, position, and target node of the context menu. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The component subscribes to `fileSystemService.currentDirectory$` to maintain the directory listing. It handles user events: `onNodeClick` sets the active file and emits the content observable if the node is a file; `onNodeDoubleClick` triggers directory navigation; and `onContextMenu` updates the internal state to show the context menu at the mouse coordinates.
- **Side Effects:** Interacts with the service layer (`FileSystemService`) to fetch data, which implies potential network or filesystem I/O depending on the service implementation. It also emits an event (`fileContentRequested`) which triggers downstream logic.
- **Error Handling:** No explicit exception handling is shown; interactions rely on the observable streams provided by `FileSystemService`.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`, `@angular/core`, `@angular/common`
- **Internal:** [FileSystemService](/editor/components/file-explorer/file-system.service.md), [FileNode](/editor/components/file-explorer/file-explorer.model.md), [ContextMenuAction](/editor/components/file-explorer/file-explorer.model.md), [ContextMenuComponent](/editor/components/file-explorer/context-menu/context-menu.component.md)
