# AssetGridComponent (`src/editor/assets/explorer/components/asset-grid/asset-grid.ts`)

This component renders the files and folders of the current view, displaying them either as a grid of tiles or a sortable list, and reports user interactions like clicks, drags, and menu requests.

## Look here to
- How to change the view mode (grid vs. list) for the asset explorer display?
- Where to hook into the asset selection logic when an entry is clicked?
- How to implement custom logic to determine if an asset entry is locked from modification?
- Where to modify the sorting criteria or direction for the displayed entries?
- How to trigger an action when an asset is dropped onto a specific folder?
- How to customize the thumbnail URL retrieval for asset entries?

## Not here
- The definition of an asset entry or file entry: see `../../asset-paths`.
- The logic for determining if an audio file is present: see [editor/scene/entities/audio-entities.ts](/editor/scene/entities/audio-entities.md).
- The mechanism for internationalization: see [i18n/i18n.ts](/i18n/i18n.md).
- The underlying structure of the asset tree: see `../../asset-tree`.

## How it works
### Rendering the Asset Grid/List
1. The component receives `entries` (AssetEntry[]) via input.
2. It uses the `mode` input (`ViewMode`) to determine if it renders as a grid or list.
3. It iterates over `entries`, using `thumbs()` to get thumbnail URLs if available.
4. It applies sorting based on `sortKey` and `sortDesc` inputs.
5. It renders each entry, binding event handlers for clicks, drag operations, and context menus.

### Handling Renaming Input Focus
1. On every view check (`ngAfterViewChecked`), the component checks if `renaming` is active.
2. If renaming is active and the input element (`renameInput`) is available, it focuses the input and selects the text.
3. If renaming is no longer active, it clears the internal `focusedRename` state.

### Handling Rename Commit/Cancel
1. When the user presses 'Enter' during renaming, `onRenameKey` emits `renameCommit` with the new base name.
2. When the user presses 'Escape', `onRenameKey` emits `renameCancel`.
3. When the input loses focus (`onRenameBlur`), if the entry matches the current renaming context, `renameCommit` is emitted.

### Handling Drag and Drop
1. `onDragStart` checks if the entry is currently being renamed; if so, it prevents the drag operation. Otherwise, it emits `itemDragStart`.
2. `onDragOver` checks if the entry is a folder and if `AssetDrag.folderAccepts` is true; if so, it prevents default behavior and sets the `dropTarget` signal to the entry's path.
3. `onDragLeave` clears the `dropTarget` signal if the leaving entry matches the current target.
4. `onDrop` checks if the target entry is a folder; if so, it emits `dropOnFolder` and clears the `dropTarget`.

## Changing it
### Changing the Default Sort Key
1. Update the default value for the `sortKey` input property from `'name'` to the desired key.
2. If the change requires new sorting logic, ensure the `SortKey` enum is updated in `../../asset-paths`.

### Modifying Drag and Drop Acceptance Rules
1. Modify the `AssetDrag.folderAccepts` function within `../../asset-drag`.
2. If the logic depends on entry metadata, ensure the `AssetEntry` structure supports the necessary flags.

### Customizing Thumbnail Visibility Logic
1. Modify the logic inside the `thumb` method to change when `visible.emit(entry)` is called.
2. If thumbnail availability depends on external state, ensure the `thumbs` input map is correctly populated upstream.

## Contracts & pitfalls
- The `locked` input function must return a boolean based on the current state of the `AssetEntry` provided to it.
- The `thumbs` input map must contain keys matching the `entry.id` for thumbnails to display correctly.
- `ngAfterViewChecked` relies on `renameInput` being available in the DOM; if the template structure changes, this focus logic will break.
- The `onDragOver` method relies on `AssetDrag.folderAccepts(event)` to correctly determine if a drop is valid for the target folder.

## Configuration
No configuration.
