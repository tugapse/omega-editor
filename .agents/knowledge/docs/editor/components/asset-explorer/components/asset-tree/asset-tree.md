# AssetTreeComponent (`editor/components/asset-explorer/components/asset-tree/asset-tree.ts`)

This component renders the project's folder structure, allowing users to navigate, expand/collapse, and perform drag-and-drop operations on folders.

## Look here to
- How to change the initial folder structure provided to the component?
- Where to hook into folder opening or collapsing events?
- How to modify the drag-and-drop behavior when hovering over a folder?
- What inputs control the currently expanded folders in the tree view?
- How to register a handler for when an item is dropped onto a folder?

## Not here
- The definition of a folder node: defined in [../../asset-paths](/editor/components/asset-explorer/components/asset-paths.md).
- The logic determining if drag operations are allowed: handled by [../../asset-drag](/editor/components/asset-explorer/components/asset-drag.md).

## How it works
### Rendering the Asset Tree
1. The component receives the root folder structure via the `tree` input.
2. It uses the `expanded` input (a `ReadonlySet<string>`) to determine which folders are visible/expanded.
3. User interactions trigger output events: `open` for folder clicks, `toggle` for expansion/collapse, and `menu` for context menus.
4. Drag events are managed by `onDragOver`, which sets the `dropTarget` signal on the folder path if drag is permitted by `folderAcceptsDrag`.
5. The `onDrop` handler is triggered, which clears the `dropTarget` and emits the `dropOnFolder` event containing the target folder path.

## Changing it
### Modifying folder structure input
1. Update the data structure provided to the `tree` input when instantiating `AssetTreeComponent`.
2. Ensure the provided structure conforms to the `FolderNode` type defined in [../../asset-paths](/editor/components/asset-explorer/components/asset-paths.md).

### Changing drag-and-drop logic
1. Modify the `onDragOver` method to change the conditions under which `event.dataTransfer.dropEffect` is set.
2. If the drag logic needs to change, review the implementation in [../../asset-drag](/editor/components/asset-explorer/components/asset-drag.md) as it is called within `onDragOver`.

## Contracts & pitfalls
- The `tree` input must be provided (`input.required<FolderNode>()`).
- The `expanded` input must be a `ReadonlySet<string>` to correctly control visibility.
- The component relies on external functions `folderAcceptsDrag` and `hasDraggedEntries` from [../../asset-drag](/editor/components/asset-explorer/components/asset-drag.md) to govern drag behavior.
- The `dropOnFolder` output expects a `{ folder: string; event: DragEvent }` object.

## Configuration
No configuration.
