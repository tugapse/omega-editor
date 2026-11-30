## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| FileSystemService | /editor/components/file-explorer/file-system.service.ts |

This component is responsible for simulating and managing the file system structure within the editor application. It provides an interface to navigate, read, and retrieve metadata about files and directories using a hardcoded mock data structure (`MOCK_FILE_SYSTEM`). Its primary responsibility is to abstract the complexity of file system operations behind observable streams.

It functions as a core service layer component, sitting between the UI layer (which consumes its observables) and the underlying data model. It relies on the `FileNode` definition from [editor/components/file-explorer/file-explorer.model.ts](/editor/components/file-explorer/file-explorer.model.ts) to structure its data and manages state via `BehaviorSubject` to notify subscribers of directory changes.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `currentDirectory$` | Observable | An observable stream that emits an array of `FileNode` objects representing the contents of the currently viewed directory. |
| `navigateToDirectory(path: string)` | Method | Initiates a simulated asynchronous navigation to a specified directory path, updating the `currentDirectory$` stream upon success. |
| `getFileContent(path: string)` | Method | Initiates a simulated asynchronous read operation to retrieve the content of a file at the given path, returning an `Observable<string>`. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service maintains state using `currentDirectorySubject`. Navigation (`navigateToDirectory`) uses a recursive helper (`findNodeByPath`) to locate the target node within the static `MOCK_FILE_SYSTEM`. It simulates latency using RxJS `delay` operators. File content retrieval also uses `findNodeByPath` to locate the file and constructs a mock string based on its metadata.
- **Side Effects:** Interacts with internal state (`currentDirectorySubject`) and simulates asynchronous I/O operations (network latency and file reading) via RxJS observables.
- **Error Handling:** If `navigateToDirectory` targets a path that is not a directory or does not exist, it falls back to emitting the children of the root directory. If `getFileContent` targets a non-file path, it returns a "File not found" string.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `rxjs`
- **Internal:** [editor/components/file-explorer/file-explorer.model.ts](/editor/components/file-explorer/file-explorer.model.ts)