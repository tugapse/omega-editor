## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| FileSystemService | [editor/components/file-explorer/file-system.service.ts](/editor/components/file-explorer/file-system.service.ts) |

This service is responsible for managing and simulating interactions with a file system structure within the editor application. Its primary role is to provide an observable interface for navigating directories and retrieving the content of specific files based on provided paths. It uses a hardcoded `MOCK_FILE_SYSTEM` object to simulate real file system operations.

This component acts as a service layer within the application architecture, mediating between the UI components (like the file explorer view) and the underlying data structure. It exposes observables (`currentDirectory$`) that allow subscribing components to react to changes in the currently viewed directory, fitting into the data flow pattern established by other services like [FileNode](/editor/components/file-explorer/file-explorer.model.md).

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `currentDirectory$` | Observable | An observable stream emitting an array of `FileNode` objects representing the contents of the currently navigated directory. |
| `navigateToDirectory(path: string)` | Method | Initiates a simulated asynchronous navigation to the specified directory path, updating the `currentDirectory$` stream upon success. |
| `getFileContent(path: string)` | Method | Initiates a simulated asynchronous read operation to retrieve the content of a file at the given path, returning the content as an observable string. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service maintains state using a `BehaviorSubject` to track the contents of the active directory. Navigation is handled by recursively searching the `MOCK_FILE_SYSTEM` using `findNodeByPath`. Directory content is emitted after a simulated 100ms delay, while file content is emitted after a 50ms delay.
- **Side Effects:** The code simulates asynchronous operations using RxJS `of()` and `delay()`, mimicking network latency or I/O operations. It mutates the internal state managed by `currentDirectorySubject`.
- **Error Handling:** If `navigateToDirectory` is called with a path that is not found or is not a directory, the service defaults the `currentDirectorySubject` to emit the children of the root directory. `getFileContent` returns a predefined "File not found" string if the path does not resolve to a file node.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `rxjs`
- **Internal:** [editor/components/file-explorer/file-explorer.model.ts](/editor/components/file-explorer/file-explorer.model.ts)