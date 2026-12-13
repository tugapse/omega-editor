# FileExplorerModel (`editor/components/file-explorer/file-explorer.model.ts`)

This file defines the structural interfaces used to represent file system nodes and context menu actions within the file explorer component.

## Look here to
- Define the structure for a file or directory node in the explorer tree.
- Add new metadata fields to a `FileNode` (e.g., permissions, modification date).
- Define new actions available in the file explorer context menu.
- Change the allowed types for a file system entry (`'file'` or `'directory'`).

## Not here
- The logic for reading the file system or rendering the explorer view.
- The implementation of the context menu actions.

## How it works
Definitions only: no runtime flow. This file defines two interfaces: `FileNode` which describes a file system entry with properties like `name`, `path`, `type`, and optional `size`, `extension`, and `children`. It also defines `ContextMenuAction` which describes an action available in a context menu via `id`, `label`, and optional `icon`.

## Changing it
### Adding a new property to FileNode
1. Modify the `FileNode` interface in `editor/components/file-explorer/file-explorer.model.ts`.
2. Ensure any consuming components or services that deserialize or serialize this structure are updated to handle the new property.

### Adding a new ContextMenuAction
1. Define the new action structure adhering to the `ContextMenuAction` interface in `editor/components/file-explorer/file-explorer.model.ts`.
2. Update the component logic that renders the context menu to include the new action ID.

## Contracts & pitfalls
- The `type` field in `FileNode` must strictly be either `'file'` or `'directory'`.
- `children` in `FileNode` must only contain other `FileNode` objects if `type` is `'directory'`.

## Configuration
No configuration.
