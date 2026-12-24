# PanoramaSlot (`editor/inspectors/sky-inspector/panorama-slot/panorama-slot.ts`)

This component manages a visual slot for displaying a sky texture, allowing users to select or drop an HDR or image file from the Asset Explorer.

## Look here to
- How to change the file extensions considered valid for a panorama slot picture.
- Where to modify the logic for displaying the asset name when the URI is present.
- How to implement a custom handler for when a file is dropped onto the slot.
- Where to adjust the filtering criteria for the asset search results in `choices`.

## Not here
- The core logic for asset discovery and file listing: managed by [AssetsExplorerService](/editor/assets/explorer/assets-explorer.service.md).
- The mapping between URIs and asset IDs: defined in [TextureRefs](/editor/assets/texture-refs.ts).
- The UI template structure: located in `panorama-slot.html`.

## How it works
### Initializing and Displaying Asset Name
1. The component initializes, injecting `AssetsExplorerService` and using `scoped('editor.inspectors.panorama_slot')` for internationalization.
2. The `name` computed signal derives the display name: it checks the input `uri`, extracts the `assetId` using `TextureRefs.assetId(uri)`, and then finds the corresponding file name from `explorer.files()`. If no ID is found, it defaults to the URI or a missing file error message.

### User Interaction Flow (Opening/Closing)
1. A user clicks the slot, triggering `toggle(event)`, which sets `isOpen` to the opposite state and clears the search term.
2. Clicking outside the component triggers the `close()` host listener, setting `isOpen` to false.
3. When the user selects an asset via the UI, `choose(id)` is called, which sets `isOpen` to false and emits the resulting URI via `picked`.

### Asset Selection via Drop
1. When a drag operation enters the slot area, `onDragOver(event)` is called, which checks if the drag type includes `OMEGA_ASSET_DRAG_TYPE` and sets `isDragOver` to true.
2. When a drop occurs, `onDrop(event)` is called, which first sets `isDragOver` to false.
3. It extracts the asset using `AssetDrag.asset(event)`. If the asset is a picture (checked via `PanoramaSlot.isPicture`), `choose(asset.id)` is called; otherwise, an error notification is sent via `explorer.notify`.

## Changing it
### Modifying Picture File Extensions
1. Locate `PanoramaSlot.isPicture` static method.
2. Update the regular expression `/\.(hdr|png|jpe?g|webp)$/i` to include or exclude desired file extensions.

### Changing Asset Name Display Logic
1. Modify the `name` computed signal getter.
2. Adjust the logic that uses `this.explorer.files().find((f) => f.id === id)?.name` to change how the name is retrieved or formatted.

### Implementing Custom Drop Handling
1. Override or modify the `onDrop(event)` method.
2. If the asset is not a picture, change the call to `this.explorer.notify(...)` to trigger a different feedback mechanism.

## Contracts & pitfalls
- The `name` computed signal relies on `AssetsExplorerService.files()` returning a list that contains an entry matching the `assetId` derived from the input `uri`.
- The `onDrop` handler strictly requires the asset to pass `PanoramaSlot.isPicture` to be accepted; non-picture assets trigger an error notification.
- The `choices` computed signal filters assets based on `PanoramaSlot.isPicture` and the current `search` signal; search logic is case-insensitive on the path.

## Configuration
No configuration.
