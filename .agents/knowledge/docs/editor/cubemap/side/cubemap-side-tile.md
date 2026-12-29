# CubemapSideTile (`src/editor/cubemap/side/cubemap-side-tile.ts`)

This component renders a single tile representing one side of a cubemap, handling visual display, drag-and-drop asset assignment, and emitting events when selected or dropped.

## Look here to
- How to change the visual representation of a cubemap side tile?
- Where is the logic for determining if a dropped asset is valid for this tile?
- How to hook into the tile selection mechanism when the tile is clicked?
- How to modify the asset drag-and-drop behavior on this tile?

## Not here
- The definition of `CubemapSide`: defined in `omega-game-engine`.
- The implementation of asset drag handling: detailed in [editor/assets/explorer/asset-drag.md](/editor/assets/explorer/asset-drag.md).
- The service responsible for notifying errors: [editor/assets/explorer/assets-explorer.service.md](/editor/assets/explorer/assets-explorer.service.md).
- The logic for determining if a slot accepts an image: [editor/inspectors/asset-slot/asset-slot-kinds.md](/editor/inspectors/asset-slot/asset-slot-kinds.md).

## How it works
### Tile Initialization and State
1. The component initializes by injecting `AssetsExplorerService` and reading required inputs: `side` (the cubemap side type), `uri` (image URI), and `picture` (source for image display).
2. It computes the display name using `sideName(this.side())`.
3. It manages local state via signals: `over` tracks if the tile is being hovered over, and `stretched` tracks if the displayed image aspect ratio is non-square.

### Drag and Drop Handling
1. When a drag event occurs (`dragOver`), the component checks if the event data includes `OMEGA_ASSET_DRAG_TYPE`; if so, it prevents default behavior and sets `over` to true.
2. When a drop event occurs (`drop`), `over` is set to false. The component extracts the asset using `AssetDrag.asset(event)`.
3. If an asset exists and the drop was not prevented, it checks if the slot accepts an 'image' using `slotTakes('image', asset)`.
4. If accepted, it emits the asset's URI via `picked.emit()`; otherwise, it notifies the explorer service of an error.

## Changing it
### Modifying the Tile's Visual Aspect Ratio Check
1. Locate the `measure` method.
2. Update the logic inside `measure(image: HTMLImageElement)` to use different properties of `image` if the current width/height comparison is insufficient for determining if the image is stretched.

### Changing the Error Notification on Drop
1. Modify the `drop` method.
2. Change the condition `if (slotTakes('image', asset))` to check against a different slot kind or asset property.
3. If the condition changes, the error notification call `this.explorer.notify(...)` might need adjustment based on the new failure mode.

## Contracts & pitfalls
- The `side` input must be provided (`input.required<CubemapSide>()`).
- The `drop` method relies on `AssetDrag.asset(event)` successfully extracting a valid asset from the `DragEvent`.
- The `drop` method assumes that if `slotTakes('image', asset)` is false, the error message template `tr('error.not_image', { name: asset.name })` is appropriate.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning state changes must occur via inputs or signals to trigger updates.

## Configuration
No configuration.
