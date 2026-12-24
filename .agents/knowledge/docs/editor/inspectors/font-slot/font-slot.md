# FontSlot (`src/editor/inspectors/font-slot/font-slot.ts`)

This component manages a field that displays or allows selection of a project font, supporting both URI input and drag-and-drop from the Asset Explorer.

## Look here to
- How to change the logic for determining if a file is considered a font (`FontSlot.isFont`).
- Where to modify the search filtering behavior for font choices in the Asset Explorer.
- How to handle the URI input (`uri` input) versus selection via drag/click.
- How to trigger the font selection modal/dropdown via the `toggle` method.
- Where to implement custom error messaging when a dropped asset is not a font.

## Not here
- The underlying mechanism for asset discovery and file listing: handled by the assets explorer service ([@editor/assets/explorer/assets-explorer.service.md](/editor/assets/explorer/assets-explorer.service.md)).
- The specific structure of asset IDs and URIs: defined in ([@editor/assets/texture-refs.ts](/editor/assets/texture-refs.ts.md)).
- The visual representation of the font slot: defined in `font-slot.html`.

## How it works
### Initializing and Displaying Font Information
1. The component initializes with an optional `uri` input.
2. The `name` computed property determines the displayed name: it checks if the `uri` corresponds to an asset ID using `TextureRefs.assetId(uri)`. If an ID exists, it queries `explorer.files()` to find the asset's name; otherwise, it defaults to the system label or an error message.

### Opening the Font Selection Interface
1. A user interaction triggers `toggle(event)`, which prevents propagation, clears the search input, and flips the `isOpen` signal state.
2. If the user clicks outside the component, the `@HostListener('document:click') close()` method sets `isOpen` to false.

### Searching and Selecting Fonts
1. The `choices` computed property filters all files from `explorer.files()`: it keeps only files where `FontSlot.isFont(f)` is true and matches the current `search` signal query.
2. When the user selects a choice (either via the UI or drop), `choose(id)` is called, which sets `isOpen` to false and emits the resulting URI via the `picked` output.

### Drag and Drop Handling
1. `onDragOver(event)` checks if the dragged item type matches `OMEGA_ASSET_DRAG_TYPE`; if so, it sets `isDragOver` to true.
2. `onDrop(event)` first sets `isDragOver` to false. It extracts the asset using `AssetDrag.asset(event)`. If the asset is a font (checked via `FontSlot.isFont`), it calls `choose(asset.id)`; otherwise, it calls `explorer.notify` with a specific error message.

## Changing it
### Changing Font File Type Recognition
1. Modify the static method `FontSlot.isFont(file)` in `font-slot.ts`.
2. Update the regex or type check to include new font extensions or types.

### Modifying Asset Explorer Interaction
1. If the font selection needs to interact with a different service or data source, inject the new service into `FontSlot` and update calls to `this.explorer`.
2. Update the logic within `onDrop` to use the new service for asset validation instead of relying solely on `FontSlot.isFont`.

## Contracts & pitfalls
- The `name` computed property relies on `explorer.files()` returning a consistent set of assets that match the asset ID derived from `uri`.
- The `onDrop` handler strictly requires the dropped item to be recognized as a font by `FontSlot.isFont`; non-matching drops result in a notification via `explorer.notify`.
- The `picked` output emits an empty string if `choose` is called with `null`, which should be handled by consumers expecting a valid URI or an empty string.

## Configuration
No configuration.
