# AssetDrag (`src/editor/assets/explorer/asset-drag.ts`)

This file defines the `AssetDrag` class, which provides static utility methods for reading and setting data types associated with drag and drop events within the asset explorer, covering asset entries, scene entities, and raw files.

## Look here to
- check if a drag event contains data for a scene entity UUID
- determine if a target folder can accept a drag operation (entries, files, or entities)
- implement the logic to populate drag data when dragging explorer entries
- extract the UUID of a scene entity from a drag event
- retrieve the keys of asset entries being dragged from a `DragEvent`
- retrieve the specific asset details when dragging a single file

## Not here
- definitions for `DraggedAsset` or `OMEGA_ASSET_DRAG_TYPE` ([editor/assets/texture-refs.md](/editor/assets/texture-refs.md))
- the structure of `AssetEntry` or `AssetTree` ([./asset-paths.md](/editor/assets/explorer/asset-paths.md), [./asset-tree.md](/editor/assets/explorer/asset-tree.md))

## How it works
### Setting drag data for explorer entries
1. Call `AssetDrag.set(event, entries)` to populate drag data.
2. The method checks for `event.dataTransfer`. If missing, it returns early.
3. It sets data for `OMEGA_ENTRIES_DRAG_TYPE` using the stringified keys of the input `entries`.
4. If `entries` contains exactly one item and that item's `kind` is 'file', it sets data for `OMEGA_ASSET_DRAG_TYPE` using a payload derived from that single entry.
5. It sets plain text data containing comma-separated names of all entries.
6. It sets `event.dataTransfer.effectAllowed` to 'copyMove'.

### Checking drag event contents
1. `AssetDrag.hasEntity(event)` checks if `event.dataTransfer?.types` includes `OMEGA_ENTITY_DRAG_TYPE`.
2. `AssetDrag.hasEntries(event)` checks if `event.dataTransfer?.types` includes `OMEGA_ENTRIES_DRAG_TYPE`.
3. `AssetDrag.hasFiles(event)` checks if `event.dataTransfer?.types` includes 'Files'.
4. `AssetDrag.folderAccepts(event)` returns true if `hasEntries`, `hasFiles`, or `hasEntity` is true.

### Retrieving data from drag event
1. `AssetDrag.entityId(event)` retrieves data associated with `OMEGA_ENTITY_DRAG_TYPE` from `event.dataTransfer` or returns null.
2. `AssetDrag.keys(event)` attempts to retrieve data associated with `OMEGA_ENTRIES_DRAG_TYPE`, parses it from JSON, and returns the array of keys or an empty array upon failure.
3. `AssetDrag.asset(event)` attempts to retrieve data associated with `OMEGA_ASSET_DRAG_TYPE`, parses it from JSON, and returns the `DraggedAsset` or null upon failure.

## Changing it
### Modifying which drag types are accepted by a folder
1. Modify `AssetDrag.folderAccepts(event)` to include checks for new drag types.
2. Ensure any new drag type is correctly registered in the source application logic that initiates the drag.

### Changing how single-file assets are represented in drag data
1. Modify `AssetDrag.set(event, entries)` to change the condition for setting `OMEGA_ASSET_DRAG_TYPE` (e.g., changing `entries.length === 1` to a different condition).
2. Update the logic that consumes this drag data to match the new payload structure.

## Contracts & pitfalls
- `AssetDrag.keys(event)` relies on the data being serialized as a JSON array of strings under `OMEGA_ENTRIES_DRAG_TYPE`; failure to parse results in an empty array.
- `AssetDrag.asset(event)` relies on the data being serialized as a `DraggedAsset` object under `OMEGA_ASSET_DRAG_TYPE`; failure to parse results in null.
- `AssetDrag.set` sets `dt.effectAllowed = 'copyMove'`, implying that the consuming drop target must handle both copy and move operations.

## Configuration
No configuration.
