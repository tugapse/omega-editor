# Asset Drag Handling (`src/editor/components/asset-explorer/asset-drag.ts`)

This file defines the data types and utility functions necessary for managing drag-and-drop operations involving assets, entries, and scene entities within the asset explorer interface.

## Look here to
- How do I check if a drag operation contains scene entity UUIDs?
- What is the specific MIME type used to carry asset entry keys for folder moves?
- How do I populate the drag data when dragging a list of `AssetEntry` objects?
- Where can I retrieve the UUID of a dragged scene entity from a drag event?
- How do I determine if a folder is capable of accepting a drag operation?

## Not here
- The definition of `DraggedAsset` or `OMEGA_ASSET_DRAG_TYPE`: found in [editor/scene/texture-refs.md](/editor/scene/texture-refs.md).
- The definition of `AssetEntry` or `entryKey`: found in ./asset-paths.md.

## How it works
### Setting Drag Data for Entries
1. Call `setDragData(event, entries)` to prepare the drag payload.
2. If `event.dataTransfer` exists, set the `OMEGA_ENTRIES_DRAG_TYPE` data using a JSON string of entry keys.
3. If `entries` contains exactly one entry and that entry's `kind` is 'file', set the `OMEGA_ASSET_DRAG_TYPE` data using a JSON string of the asset payload.
4. Set the plain text data for the drag event using comma-separated entry names.
5. Set `event.dataTransfer.effectAllowed` to 'copyMove'.

### Retrieving Dragged Entry Keys
1. Call `draggedKeys(event)` to extract entry keys.
2. Attempt to retrieve data using `OMEGA_ENTRIES_DRAG_TYPE`.
3. Parse the raw string data; return an empty array upon parsing failure.

### Retrieving Dragged Asset
1. Call `draggedAsset(event)` to extract a single asset payload.
2. Attempt to retrieve data using `OMEGA_ASSET_DRAG_TYPE`.
3. Parse the raw string data; return `null` upon parsing failure.

## Changing it
### Modifying the Entity Drag Type
1. Update the constant `OMEGA_ENTITY_DRAG_TYPE` in this file if the MIME type needs to change.
2. Update any calling code that checks for this type to match the new constant.

### Changing how single files are represented in drag data
1. Modify the logic within `setDragData` to change the condition (`entries.length === 1 && first.kind === 'file'`) or the structure of the `payload` object.
2. Ensure any consuming code that relies on the structure of `OMEGA_ASSET_DRAG_TYPE` is updated simultaneously.

## Contracts & pitfalls
- `setDragData` relies on `entries` being an array of `AssetEntry` objects; if not, the behavior is undefined beyond setting plain text.
- `draggedKeys` and `draggedAsset` use `try...catch` blocks to handle JSON parsing errors, defaulting to empty/null results instead of throwing.
- The logic in `setDragData` specifically handles a single file drag by creating a `DraggedAsset` payload; multi-entry drags do not use this specific payload.

## Configuration
No configuration.
