# TerrainPlantBrush (`src/editor/terrain/inspector/components/shared/terrain-plant-brush/terrain-plant-brush.ts`)

This component provides a reusable UI panel for painting, erasing, or restoring plant and ground-detail channels within the terrain editor.

## Look here to
- How to change the brush radius or strength for plant painting operations?
- Where to modify the available plant painting modes ('draw', 'erase', 'restore')?
- How to trigger the auto-fill feature or manage undo/redo states from the UI?
- What inputs control the visual state of the brush panel (e.g., `active`, `canUndo`)?

## Not here
- The definition of `PlantChannel` or `PlantPaintMode` (defined in `omega-game-engine`).
- The implementation details of brush controls or undo bars ([../terrain-brush-controls/terrain-brush-controls.md](/editor/terrain/inspector/components/shared/terrain-brush-controls/terrain-brush-controls.md), [../terrain-undo-bar/terrain-undo-bar.md](/editor/terrain/inspector/components/shared/terrain-undo-bar/terrain-undo-bar.md)).
- The translation keys used for labels (referenced via `tr` from `../../../terrain-labels`).

## How it works
### Initialization and State Display
1. The component initializes by reading input properties like `channel`, `active`, `activeMode`, `brushRadius`, `brushStrength`, and `brushHardness`.
2. It calculates the `channelLabel` using `TerrainLabels.plantChannel(this.channel)` to display the human-readable channel name.
3. It exposes a fixed list of `plantModes` containing 'draw', 'erase', and 'restore' options, which are used to drive the UI selection.

### Event Emission Flow
1. User interaction triggers outputs: `toggleAutoFill` is emitted when auto-fill state changes.
2. Selection of a painting mode emits `selectMode` with the chosen `PlantPaintMode`.
3. Changes to brush parameters emit `brushChange` with a `BrushChangeEvent`.
4. Undo/Redo actions emit `undo` or `redo` events, respectively.
5. Clearing the brush emits the `clear` event.

## Changing it
### Adjusting Brush Parameters
1. Modify the default values for `brushRadius`, `brushStrength`, or `brushHardness` directly on the `@Input()` properties.
2. Ensure any consuming component updates these inputs when the user interacts with the brush controls.

### Adding a New Paint Mode
1. Update the `plantModes` array to include a new object defining the `id`, `label`, `icon`, and `hint` for the new mode.
2. Update the translation keys referenced in the new mode's hint/label if necessary.
3. Ensure the consuming logic (not in this file) recognizes the new `PlantPaintMode` ID.

## Contracts & pitfalls
- The component relies on the `channel` input being a valid `PlantChannel` for `TerrainLabels.plantChannel` to function correctly.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning state changes must be driven explicitly via `@Input()` updates or emitted `@Output()` events to trigger UI refreshes.
- The `plantModes` array is hardcoded; adding new modes requires modifying this specific array.
- The `tr` property is a read-only reference to the translation utility, which must be available in the parent scope.

## Configuration
No configuration.
