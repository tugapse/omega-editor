# FileSystemService (`editor/components/file-explorer/file-system.service.ts`)

This service manages the state and retrieval of file system data, currently implemented using a hardcoded mock structure.

## Look here to
- How do I change the mock file system data structure or content?
- Where is the logic to navigate to a specific directory path?
- How can I retrieve the content of a file given its path?
- What happens when `navigateToDirectory` is called with an invalid path?

## Not here
- The actual implementation of internationalization lookups: handled by [i18n/i18n.md](/i18n/i18n.md).
- The application startup sequence: managed by [main.md](/main.md).

## How it works
### Initialization Flow
1. The `FileSystemService` constructor executes.
2. It calls `navigateToDirectory('/')` to initialize the view with the root directory content.

### Navigating Directory Flow
1. `navigateToDirectory(path)` is called with a target `path`.
2. `findNodeByPath` searches the `MOCK_FILE_SYSTEM` for the node matching `path`.
3. An RxJS `of().pipe(delay(100))` simulates asynchronous retrieval.
4. If the found `node` is a directory and has `children`, `this.currentDirectorySubject` emits the `node.children`.
5. Otherwise (path not found or not a directory), `this.currentDirectorySubject` emits the children of the root `MOCK_FILE_SYSTEM`.

### Getting File Content Flow
1. `getFileContent(path)` is called with a file `path`.
2. `findNodeByPath` locates the corresponding node in `MOCK_FILE_SYSTEM`.
3. If the node is a file, a mock content string is constructed using `node.name`, `node.path`, and `node.size`.
4. If the node is not found or not a file, the translation key `tr('info.mock_content', { path: path })` is used.
5. An RxJS `of().pipe(delay(50))` simulates asynchronous file reading and emits the resulting string.

## Changing it
### Modifying Mock Data
1. Update the structure or content within the `MOCK_FILE_SYSTEM` constant.
2. Ensure any new paths or file types align with the expected `FileNode` structure.

### Changing Directory Navigation Logic
1. Modify the logic inside `navigateToDirectory` if the fallback behavior (defaulting to root) needs adjustment.
2. If path resolution needs to be more complex than simple recursion, update `findNodeByPath`.

## Contracts & pitfalls
- `navigateToDirectory` relies on `findNodeByPath` successfully resolving a directory node; failure results in a fallback to root children.
- `getFileContent` assumes that if a node is found but is not a file, it should return a mock info string via `tr('info.mock_content', ...)`.
- The service relies entirely on the static `MOCK_FILE_SYSTEM` structure; any real implementation would require replacing this mock data source.

## Configuration
No configuration.
