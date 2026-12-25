# AssetGridComponent (`editor/assets/explorer/components/asset-grid/asset-grid.ts`)

This component renders the files and folders of the current view, presenting them either as a grid of tiles or a sortable list, and reports user interactions like clicks and drags.

## Look here to
- How to change the view mode from 'grid' to 'list' (or vice versa).
- Where to hook into the asset selection process when an entry is clicked.
- How to modify the sorting logic or criteria used for displaying entries.
- Where to implement custom logic for determining if an asset thumbnail is visible.
- How to intercept or modify the drag-and-drop behavior onto a folder.
- Where to control the state of renaming an asset entry.

## Not here
- The definition of an `AssetEntry` or `FileEntry` structure ([editor/assets/explorer/components/asset-grid/asset-grid.ts]).
- The specific logic for determining if an audio file is valid ([editor/scene/entities/audio-entities.ts]).
- The mechanism for generating thumbnail URLs ([editor/assets/texture-refs.ts]).
- The internationalization strings used for display ([i18n/i18n.ts]).

## How it works
### Rendering the Asset Grid
1. The component receives `entries` (AssetEntry[]) via input and uses `mode` (ViewMode) to determine rendering style.
2. It uses `thumbs` input to retrieve thumbnail URLs for display.
3. It uses `sortKey` and `sortDesc` inputs to determine the display order.
4. It emits `itemClick` when an entry is clicked, and `itemOpen` when a folder is navigated into.

### Handling Renaming
1. When `renaming` input is set, `ngAfterViewChecked` focuses the associated rename input element (`renameInput`).
2. User input is captured via `onRenameKey` (commits on Enter, cancels on Escape) or `onRenameBlur` (commits on blur).
3. The committed name is emitted via `renameCommit` or `renameCancel`.

### Handling Drag and Drop
1. `onDragStart` checks if renaming is active; if so, it prevents the drag operation. Otherwise, it emits `itemDragStart`.
2. `onDragOver` checks if the target entry is a folder and if `AssetDrag.folderAccepts` allows the drop; if so, it sets the `dropTarget` signal.
3. `onDrop` emits `dropOnFolder` if the target is a folder, and clears the `dropTarget`.

## Changing it
### Modifying the Drag and Drop Acceptance Rules
1. Update the logic within `onDragOver` if the criteria for accepting a drop onto a folder need to change.
2. Ensure any necessary changes to `AssetDrag.folderAccepts` are reflected in [editor/assets/explorer/components/asset-grid/asset-grid.ts] or its dependency.

### Altering Rename Commit Behavior
1. Modify the logic inside `onRenameKey` or `onRenameBlur` to change when the commit is triggered (e.g., changing the key from 'Enter' to 'Tab').
2. Ensure the emitted data structure in `renameCommit` matches expectations elsewhere in the application.

## Contracts & pitfalls
- The `locked` input function must correctly return `true` for any entry that should prevent modification, as this state is checked during interaction handling.
- The `thumbs()` input must provide a valid URL for an entry ID if the component is expected to display a thumbnail for that entry.
- `ngAfterViewChecked` relies on `renameInput` being available; if the template structure changes, this focus logic will break.
- `onDragOver` relies on `AssetDrag.folderAccepts` to correctly determine if the drop is valid for the target folder.

## Configuration
No configuration.
