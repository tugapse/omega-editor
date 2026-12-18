# FileExplorerModel (`editor/assets/file-explorer/file-explorer.model.ts`)

This file defines the TypeScript interfaces, `FileNode` and `ContextMenuAction`, used to structure file system data and context menu interactions within the file explorer component.

## Look here to
- Define a new property on a file or directory node in the file explorer view.
- Change the structure of an action item shown in the file explorer context menu.
- Determine the required fields for representing a file system entry.

## Not here
- Logic for reading or traversing the actual file system.
- Implementation of the file explorer component itself.

## How it works
Definitions only: no runtime flow. This file defines the data shapes for file system nodes (`FileNode`) and context menu actions (`ContextMenuAction`).

## Changing it
No extension points: change the code directly.

## Contracts & pitfalls
- `FileNode.type` must strictly be `'file'` or `'directory'`.
- `FileNode.children` is only present and relevant if `FileNode.type` is `'directory'`.
- `ContextMenuAction.id` must be unique for each action within a given context.

## Configuration
No configuration.
