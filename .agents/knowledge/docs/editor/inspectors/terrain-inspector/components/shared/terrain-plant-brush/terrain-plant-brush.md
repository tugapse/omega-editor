# TerrainPlantBrush (`src/editor/inspectors/terrain-inspector/components/shared/terrain-plant-brush/terrain-plant-brush.ts`)

This component provides a reusable brush panel interface for painting, erasing, or restoring plant and ground-detail channels within the terrain inspector.

## Look here to
- How to change the brush's behavior (e.g., radius, strength) for plant channels?
- Where to hook into the brush change event when painting terrain?
- How to enable or disable the auto-fill feature on the brush?
- What are the available paint modes ('draw', 'erase', 'restore') and how are they exposed?
- How does this component signal when the undo/redo actions should be triggered?

## Not here
- The specific implementation details of the terrain brush controls are in [../terrain-brush-controls/terrain-brush-controls.md](/editor/inspectors/terrain-inspector/components/shared/terrain-brush-controls/terrain-brush-controls.md).
- The undo bar functionality is managed by [../terrain-undo-bar/terrain-undo-bar.md](/editor/inspectors/terrain-inspector/components/shared/terrain-undo-bar/terrain-undo-bar.md).
- The mapping of `PlantChannel` to a display label is handled by `plantChannelName` utility.

## How it works
### Component Initialization and Input Binding
1. The component initializes with required inputs: `channel` (the target `PlantChannel`), and various control flags like `autoFill`, `active`, `activeMode`, `brushRadius`, `brushStrength`, and `brushHardness`.
2. It exposes several `@Output` events (`toggleAutoFill`, `selectMode`, `brushChange`, `undo`, `redo`, `clear`) allowing parent components to react to user interactions.
3. The `channelLabel` getter derives the display name for the channel using `plantChannelName(this.channel)`.

## Changing it
### Adjusting Brush Parameters
1. Modify the `@Input()` properties (`brushRadius`, `brushStrength`, `brushHardness`) to change the brush's physical characteristics.
2. Ensure the parent component supplying these inputs is correctly managing the state for the brush interaction.

### Modifying Paint Modes
1. Update the `plantModes` array to add, remove, or modify the available paint modes.
2. Ensure any new mode ID is correctly reflected in the logic consuming the `selectMode` output.

## Contracts & pitfalls
- The component relies on the `channel` input being a valid `PlantChannel` type.
- The `ChangeDetectionStrategy.OnPush` dictates that state changes must be communicated via `@Input()` changes or `@Output()` events for the view to update.
- The `plantModes` array defines the contract for available modes; external logic must respect these defined IDs.

## Configuration
No configuration.
