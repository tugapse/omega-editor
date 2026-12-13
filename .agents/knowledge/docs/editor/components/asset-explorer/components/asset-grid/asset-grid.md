# AssetGridComponent (`src/editor/components/asset-explorer/components/asset-grid/asset-grid.ts`)

This component renders the files and folders of the current view, presenting them either as a grid of tiles or a sortable list, and reports user interactions like clicks and drags to the parent explorer.

## Look here to
- How to change the display mode from grid to list view?
- Where to modify the logic for handling drag-and-drop operations onto a folder?
- How to customize the sorting behavior (e.g., change default sort key or direction)?
- Where is the logic for focusing the rename input field when renaming is active?
- How to determine the correct thumbnail URL for an asset entry?

## Not here
- The definition of `AssetEntry` or `FileEntry`: defined in `../../asset-paths`.
- The logic for determining if a folder accepts a drag operation: `folderAcceptsDrag` in `../../asset-drag`.
- The implementation of internationalization: `scoped` utility in `../../../../../i18n/i18n`.

## How it works
### Rendering the Asset Grid
1. The component receives `entries` (AssetEntry[]) via input.
2. It uses `mode` input (`ViewMode`) to determine if it renders as a grid or list.
3. It iterates over `entries`, using `typeIcon` and `typeLabel` to render icons and labels.
4. It binds event handlers (`onDragStart`, `onDragOver`, `onDrop`) to manage drag state via `dropTarget` signal.
5. It uses `ngAfterViewChecked` to manage focus on the rename input if `renaming` input is set.

### Handling Renaming Input
1. When `renaming` input is provided, `ngAfterViewChecked` focuses the `renameInput` element and selects the text.
2. Pressing 'Enter' on the input triggers `renameCommit` output with the new base name.
3. Pressing 'Escape' triggers `renameCancel` output.
4. Blurring the input while renaming is active triggers `renameCommit` output.

### Handling Drag and Drop
1. `onDragStart` checks if the entry is currently being renamed; if so, it prevents drag start. Otherwise, it emits `itemDragStart`.
2. `onDragOver` checks if the entry is a folder and accepts drag; if so, it prevents default behavior, sets `dropEffect` on the dataTransfer, and updates `dropTarget` to the folder's path.
3. `onDragLeave` clears `dropTarget` if the leaving entry matches the current `dropTarget`.
4. `onDrop` checks if the dropped entry is a folder; if so, it emits `dropOnFolder` and clears `dropTarget`.

## Changing it
### Changing the default sort key
1. Modify the default value for the `sortKey` input in `AssetGridComponent` definition.
2. Update the logic in `sortArrow` if the visual indicator needs to change based on a new default.

### Implementing a custom thumbnail source
1. Modify the `thumb` method to check for a new condition or source for the thumbnail URL.
2. If the new source is external, ensure the `thumbs` input is correctly populated by the parent component.

## Contracts & pitfalls
- The component relies on `AssetEntry` having `kind`, `name`, `originalPath`, `path`, `id`, and `type` properties.
- The `locked` input function must return a boolean for every entry passed to the component.
- Drag operations are only initiated if the entry is not currently being renamed (`renaming() === entryKey(entry)` check).
- The `thumb` method emits `visible` when a thumbnail URL is not available and the entry is not deleted, suggesting the parent should handle visibility logic based on this emission.

## Configuration
No configuration.
