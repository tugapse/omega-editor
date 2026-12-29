# AssetSlot (`editor/inspectors/asset-slot/asset-slot.ts`)

This component renders a field that holds a project file, allowing selection via a modal or by dropping an asset from the Asset Explorer. It emits the URI of the selected asset or an empty string if none is picked.

## Look here to
- How do I change the logic for filtering assets shown in the dropdown based on the `search` input?
- Where is the logic to determine if an asset is valid for this slot based on `AssetSlotKind`?
- How can I modify the behavior when an asset is dropped onto the slot?
- What controls the visibility of the asset selection modal?

## Not here
- The definition of asset types and kinds: found in [editor/inspectors/asset-slot/asset-slot-kinds.md](/editor/inspectors/asset-slot/asset-slot-kinds.md).
- The service responsible for listing and querying all project files: [editor/assets/explorer/assets-explorer.service.md](/editor/assets/explorer/assets-explorer.service.md).
- The utility for converting asset IDs to URIs and vice versa: [editor/assets/texture-refs.md](/editor/assets/texture-refs.md).

## How it works
### Asset Selection Flow
1. The component initializes with an optional `uri` input and a required `accepts` input defining its type.
2. The user interacts via `toggle()` to open the selection modal (`isOpen` signal).
3. If the user types into the `search` signal, the `choices` computed property filters all files from `explorer.files()` based on the search query and the slot's acceptance criteria (`slotTakes`).
4. The user selects an item, calling `choose(id)`, which sets `isOpen` to false and emits the resulting URI via `picked`.
5. If the user clicks outside the component, the `close()` host listener sets `isOpen` to false.

### Drag and Drop Flow
1. When a drag event enters the component area, `onDragOver()` sets `isDragOver` to true, provided the drag type is `OMEGA_ASSET_DRAG_TYPE`.
2. When a drop occurs, `onDrop()` sets `isDragOver` to false.
3. The component extracts the asset using `AssetDrag.asset(event)`.
4. If the asset is valid for the slot (`slotTakes(this.accepts(), asset)`), `choose(asset.id)` is called.
5. If the asset is invalid, `explorer.notify()` is called to report an error using the localized message for the wrong key.

## Changing it
### Modifying asset filtering logic
1. Update the `slotTakes` function within [editor/inspectors/asset-slot/asset-slot-kinds.md](/editor/inspectors/asset-slot/asset-slot-kinds.md) if the acceptance criteria need to change.
2. Adjust the filtering logic inside the `choices` computed property in `AssetSlot` if the search behavior needs modification.

### Changing the drop handler behavior
1. Modify the `onDrop` method in `AssetSlot` to change the validation check (`slotTakes(this.accepts(), asset)`).
2. If the error notification needs to change, update the localization keys used in `tr(this.kind().wrongKey, { name: asset.name })`.

## Contracts & pitfalls
- The `accepts` input must be provided and must correspond to a valid key in `ASSET_SLOT_KINDS`.
- The `name` computed property relies on `explorer.files()` containing an entry for the asset ID derived from `this.uri()`. If the file is missing from the explorer service, it defaults to `tr('error.missing_file')`.
- The `onDrop` handler strictly requires the drag event to contain `OMEGA_ASSET_DRAG_TYPE`.
- The `picked` output emits an empty string if `choose` is called with `null`.

## Configuration
No configuration.
