# FileExplorerComponent (`src/editor/assets/file-explorer/file-explorer.component.ts`)

This component is responsible for rendering the navigable file system structure, handling user interactions like selection and navigation, and managing context menu display.

## Look here to
- How to trigger the loading of a file's content when a file node is clicked?
- Where is the logic to change the currently viewed directory when a folder is double-clicked?
- How to modify the default actions available in the context menu (e.g., adding 'copy')?
- Where is the state managed for showing and positioning the context menu?

## Not here
- The implementation details of file system operations (reading/navigating): handled by `FileSystemService` ([./file-system.service.md]).
- The visual representation of the context menu itself: handled by `ContextMenuComponent` ([../shell/context-menu/context-menu.component.md]).
- Internationalization strings: managed by `scoped` from `i18n` ([../../i18n/i18n.md]).

## How it works
### Initializing Directory Listing
1. The component initializes `directoryListing$` by subscribing to `fileSystemService.currentDirectory$`.

### Handling File Selection
1. When `onNodeClick(node)` is called and `node.type` is 'file', the component sets `activeFile` to the node.
2. It then calls `fileSystemService.getFileContent(node.path)` to get the content observable.
3. The resulting observable is emitted via the `fileContentRequested` output event.

### Handling Directory Navigation
1. When `onNodeDoubleClick(node)` is called and `node.type` is 'directory', the component sets `activeFile` to null.
2. It calls `fileSystemService.navigateToDirectory(node.path)` to update the view.

### Displaying Context Menu
1. When `onContextMenu(event, node)` is called, the component updates `contextMenuState` to set `isVisible` to true, capturing the mouse coordinates (`event.clientX`, `event.clientY`) and the target `node`.
2. When `handleContextMenuAction(event)` is called, it logs the action ID and node, currently serving as a placeholder for implementing specific file system operations.

## Changing it
### Modifying File Selection Behavior
1. Modify `onNodeClick(node)` to include logic for non-file nodes if necessary.
2. Update the logic within `fileSystemService.getFileContent` if the content retrieval mechanism needs alteration.
3. Ensure the `fileContentRequested` output is correctly consumed by the parent component.

### Changing Context Menu Actions
1. Update the initial array within `contextMenuState` definition to change the available actions (e.g., changing labels or IDs).
2. Implement the logic inside `handleContextMenuAction(event)` for the specific `action.id` being changed (e.g., implementing the delete logic).

## Contracts & pitfalls
- The component relies on `FileSystemService` providing a valid `currentDirectory$` observable stream.
- `onNodeClick` assumes that if `node.type` is 'file', `node.path` is valid for `fileSystemService.getFileContent`.
- `onNodeDoubleClick` assumes that if `node.type` is 'directory', `node.path` is valid for `fileSystemService.navigateToDirectory`.
- The context menu actions are currently logged only; implementing them requires extending `handleContextMenuAction` to call appropriate methods on `FileSystemService`.

## Configuration
No configuration.
