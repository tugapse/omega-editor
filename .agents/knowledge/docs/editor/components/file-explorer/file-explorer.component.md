# FileExplorerComponent (`src/editor/components/file-explorer/file-explorer.component.ts`)

This component is responsible for displaying the file and directory structure of the current project context and handling user interactions like selection, navigation, and context menu invocation.

## Look here to
- How to trigger the loading of file content when a file node is clicked?
- Where is the current directory listing observable sourced from?
- How to initiate navigation to a different directory upon double-clicking a folder?
- How to customize the actions available in the context menu?
- Where should I hook into the context menu action handling logic?

## Not here
- The definition of a `FileNode` or `ContextMenuAction`: defined in `./file-explorer.model`.
- The implementation of file system operations (reading content, navigating): handled by `FileSystemService` ([./file-system.service.md](/src/editor/components/file-explorer/file-system.service.md)).
- Internationalization strings: managed by `scoped` from `../../../i18n/i18n`.

## How it works
### Initializing Directory Listing
1. The component instantiates `FileSystemService` in the constructor.
2. `directoryListing$` is initialized by subscribing to `this.fileSystemService.currentDirectory$`.

### Handling File Selection
1. User clicks a `FileNode` via `onNodeClick`.
2. If the node type is 'file', `activeFile` is set to the node.
3. `this.fileSystemService.getFileContent(node.path)` is called to get an Observable of the content.
4. This Observable is emitted via the `fileContentRequested` output event.

### Handling Directory Navigation
1. User double-clicks a `FileNode` via `onNodeDoubleClick`.
2. If the node type is 'directory', `activeFile` is set to `null`.
3. `this.fileSystemService.navigateToDirectory(node.path)` is called to change the view context.

### Displaying Context Menu
1. User right-clicks a `FileNode` via `onContextMenu`.
2. The component updates `contextMenuState` signal to set `isVisible` to true, capturing the mouse coordinates (`x`, `y`) and the target `node`.
3. The `ContextMenuComponent` uses this state to render the menu.

## Changing it
### Modifying File Content Request Behavior
1. Change the logic inside `onNodeClick` to alter how `this.fileSystemService.getFileContent(node.path)` is called or what it returns.
2. Ensure the `fileContentRequested` output emitter is correctly wired up in the parent component consuming this component.

### Changing Directory Navigation Logic
1. Modify `onNodeDoubleClick` to include checks or alternative actions before calling `this.fileSystemService.navigateToDirectory(node.path)`.
2. Verify that the parent component correctly reacts to `activeFile` being set to `null` after navigation.

## Contracts & pitfalls
- The component relies on `FileSystemService` providing a valid `currentDirectory$` Observable stream.
- The `fileContentRequested` output expects an `Observable<string>`; ensure the service always emits strings or handle downstream type errors.
- The context menu actions are hardcoded with initial labels derived from `tr('context_menu....')`; modifying these requires updating the i18n keys or the component's initial state.
- The `handleContextMenuAction` currently only logs; any functional implementation for 'new-file', 'delete', etc., must be added here.

## Configuration
No configuration.
