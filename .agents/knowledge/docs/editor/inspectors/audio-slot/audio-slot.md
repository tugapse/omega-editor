# AudioSlot (`src/editor/inspectors/audio-slot/audio-slot.ts`)

This component provides a UI field for selecting or dropping a single audio file asset into a project slot, managing the selection state and emitting the result.

## Look here to
- change how the displayed name is derived when the URI is present but the asset ID is missing
- modify the filtering logic for audio files shown in the selection dropdown
- adjust the behavior when a file is dropped onto the component area
- change the default text displayed when no audio file is selected
- alter the component's interaction with the Asset Explorer service

## Not here
- The definition of what constitutes an audio file: handled by [editor/scene/entities/audio-entities.ts](/editor/scene/entities/audio-entities.md).
- The mechanism for asset drag and drop handling: managed by [editor/assets/explorer/asset-drag.ts](/editor/assets/explorer/asset-drag.md).
- The list of all available assets: provided by [editor/assets/explorer/assets-explorer.service.ts](/editor/assets/explorer/assets-explorer.service.md).
- Internationalization strings: managed by [i18n/i18n.ts](/i18n/i18n.md).

## How it works
### Initializing the Slot
1. The component initializes with an input `uri` (the current asset URI) and `emptyLabel` (the label for the empty state).
2. The `name` computed property determines the displayed name: if `uri` is empty, it uses `emptyLabel` or a fallback translation; otherwise, it attempts to resolve the name using `AssetsExplorerService.files()` based on the asset ID derived from `uri`.
3. The `choices` computed property filters all assets from `AssetsExplorerService.files()` to include only audio files (checked via `AudioEntities.isAudioFile`) that match the current `search` signal, and sorts them by name.

### User Interaction Flow (Clicking to Select)
1. A user clicks the slot, triggering `toggle()`, which sets `isOpen` to true and clears the `search` signal.
2. The user interacts with the dropdown, potentially typing into the search field, updating the `search` signal.
3. When a choice is made, `choose(choice)` is called, which sets `isOpen` to false and emits the selected `AudioChoice` via the `picked` output.
4. Clicking outside the component triggers the `close()` host listener, setting `isOpen` to false.

### Drag and Drop Flow
1. When a drag operation enters the component area, `onDragOver()` is called, which sets `isDragOver` to true, provided the drag type matches `OMEGA_ASSET_DRAG_TYPE`.
2. When a file is dropped, `onDrop()` is called, which first sets `isDragOver` to false.
3. `AssetDrag.asset(event)` extracts the asset; if successful and the asset is an audio file (`AudioEntities.isAudioFile(asset)`), `choose(asset)` is called.
4. If the dropped asset is not audio, an error notification is sent via `explorer.notify()`.

## Changing it
### Changing the asset name resolution logic
1. Modify the logic inside the `name` computed property in `AudioSlot`.
2. If you need to change how the fallback name is derived when `TextureRefs.assetId(uri)` fails, adjust the line that returns `uri.split('/').pop() || uri`.

### Modifying audio file filtering criteria
1. Adjust the filtering condition within the `choices` computed property.
2. If you need to change the criteria beyond `AudioEntities.isAudioFile(f)` or the path matching, modify the filter callback.

## Contracts & pitfalls
- The component relies on `AssetsExplorerService.files()` returning a consistent list of assets for both displaying the current name and populating the choices.
- The `name` computed property assumes that if `TextureRefs.assetId(uri)` yields an ID, that ID exists in the asset list returned by `explorer.files()`; otherwise, it defaults to an error message.
- The `onDrop` handler strictly requires the dropped asset to pass `AudioEntities.isAudioFile(asset)` to be considered valid.
- The `toggle()` method explicitly clears the `search` signal upon opening the picker.

## Configuration
No configuration.
