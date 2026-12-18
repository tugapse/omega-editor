# FileSystemService (`src/editor/assets/file-explorer/file-system.service.ts`)

This service manages the state and operations for interacting with a mock file system structure within the editor, providing observable streams for directory contents and file content.

## Look here to
- How do I change the initial directory loaded when the service starts?
- Where is the mock data structure (`MOCK_FILE_SYSTEM`) defined and how can I modify it?
- How can I simulate different file system responses or errors during navigation?
- What is the observable stream (`currentDirectory$`) used to track the currently viewed directory contents?
- How do I retrieve the content of a specific file path using `getFileContent`?

## Not here
- The definition of the file structure model (`FileNode`): defined in `./file-explorer.model`.
- Internationalization lookups: handled via `scoped` from `../../../i18n/i18n`.
- The main application entry point: referenced in `main.ts`.

## How it works
### Initialization Flow
1. The `FileSystemService` constructor calls `navigateToDirectory('/')` to initialize the view to the root directory.
2. `navigateToDirectory(path)` uses `findNodeByPath` to locate the target node within `MOCK_FILE_SYSTEM`.
3. If the node is found, is a directory, and has children, the children are emitted to `currentDirectorySubject` after a 100ms delay.
4. If the path is not found or the node is not a directory, the service defaults to emitting the children of the root directory (`MOCK_FILE_SYSTEM.children`).

### File Content Retrieval Flow
1. `getFileContent(path)` uses `findNodeByPath` to locate the file node.
2. If the node is a file, a mock content string is constructed based on its name, path, and size.
3. If the node is not found or is not a file, a localized message is returned via `tr('info.mock_content', { path: path })`.
4. The resulting content (mock or localized) is wrapped in an observable and emitted after a 50ms delay.

## Changing it
### Modifying Mock File System Data
1. Locate and edit the `MOCK_FILE_SYSTEM` constant at the top of the file.
2. Update the `name`, `path`, `type`, `size`, or `children` arrays as needed.
3. No other files need modification as this service relies solely on this internal constant for its mock behavior.

### Changing Navigation Delay
1. Modify the `delay(100)` operator within `navigateToDirectory` to change the simulated latency for directory changes.
2. This change only affects the perceived asynchronous behavior of directory navigation within the service.

## Contracts & pitfalls
- The service relies entirely on the structure defined in `MOCK_FILE_SYSTEM`; any external code expecting a different structure must account for this mock implementation.
- `navigateToDirectory` uses `of()` and `delay(100)` which means directory updates are inherently asynchronous and subject to this fixed delay.
- `getFileContent` simulates file reading with a fixed 50ms delay; this is not a real I/O operation.
- If `findNodeByPath` returns `undefined`, `navigateToDirectory` falls back to the root children, which might hide navigation errors.

## Configuration
No configuration.
