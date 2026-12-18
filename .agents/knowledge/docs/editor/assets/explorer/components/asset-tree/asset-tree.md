# AssetTreeComponent (`src/editor/assets/explorer/components/asset-tree/asset-tree.ts`)

This component renders the hierarchical structure of project folders and allows for user interaction such as navigation, expansion, and drag-and-drop operations.

## Look here to
- How to pass in the root folder structure for the asset tree?
- Where do I hook into the event when a folder is clicked to open it?
- How do I track which folders are currently expanded in the view?
- Where is the logic for handling a file being dropped onto a folder?
- How can I trigger a context menu on an asset entry?

## Not here
- The definition of a folder node structure: defined in `../../asset-paths`.
- The logic determining if a drag operation is valid: handled by `AssetDrag` (imported).

## How it works
### Rendering the Tree Structure
1. The component receives the `tree` input (`FolderNode`) which dictates the entire folder structure to display.
2. The component uses the `expanded` input (`ReadonlySet<string>`) to determine which nodes should be visually expanded.
3. User interactions (click, dragover, drop) trigger output events (`open`, `toggle`, `dropOnFolder`) which are consumed by parent components.

### Handling Drag and Drop
1. When a user hovers over a folder, `onDragOver` is called. This checks if the drag is valid using `AssetDrag.folderAccepts` and sets the `dropTarget` signal to the folder's path.
2. When the user releases the mouse over a folder, `onDrop` is called. This clears the `dropTarget` signal and emits the `dropOnFolder` event containing the target folder path.

## Changing it
### Modifying the visual structure or initial data
1. Update the `tree` input binding in the parent component to provide a different `FolderNode`.
2. Ensure the parent component correctly manages and provides the `expanded` input set.

### Changing drag-and-drop acceptance criteria
1. Modify the logic within `AssetDrag.folderAccepts` (external dependency) to change what types of assets can be dropped.
2. If changing drop behavior, ensure the `dropOnFolder` output is handled correctly by the consuming component.

## Contracts & pitfalls
- The `tree` input must always be provided (`input.required<FolderNode>()`).
- The `dropTarget` signal is managed internally and should not be directly manipulated externally.
- `onDragOver` relies on `AssetDrag.folderAccepts` to determine if the event should proceed; if this check fails, no state change occurs.
- The `onDrop` handler explicitly sets `dropTarget` to `null` upon emission.

## Configuration
No configuration.
