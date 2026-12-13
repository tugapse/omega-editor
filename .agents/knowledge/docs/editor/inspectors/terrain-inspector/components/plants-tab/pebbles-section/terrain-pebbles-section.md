# TerrainPebblesSection (`src/editor/inspectors/terrain-inspector/components/plants-tab/pebbles-section/terrain-pebbles-section.ts`)

This component manages the configuration and toggling of the `TerrainPebblesBehaviour` within the Terrain Inspector's Plants tab.

## Look here to
- How to enable or disable the `TerrainPebblesBehaviour` on a terrain entity.
- Where to modify parameters like 'density', 'radius', or 'seed' for pebbles.
- How to change the pebble size using the two-sided input controls.
- How to toggle specific terrain layers affecting pebble placement.
- Where to hook into brush changes to update pebble settings.

## Not here
- The definition of `TerrainPebblesBehaviour` itself, which is imported from `omega-game-engine`.
- The implementation details of the `TerrainInspectorStateService` or its state management.
- The rendering logic for the chip toggles, handled by [ChipToggleList](/editor/components/inspector-components/chip-toggle-list/chip-toggle-list.md).
- The structure of the terrain entity or its parent, which is accessed via `this.state.terrain.parent`.

## How it works
### Toggling Pebbles Behaviour
1. The component checks if a parent entity exists via `this.state.terrain.parent`.
2. If `pebbles` exists (i.e., it is active), `entity.removeBehaviour(had)` is called to deactivate it.
3. If `pebbles` does not exist, a new `TerrainPebblesBehaviour` instance is created, initialized with `stonyLayers(this.state.terrain)`, and added to the entity via `entity.addBehaviour(p)`.
4. `this.state.notifySceneUpdated()` is called regardless of the toggle outcome.

### Setting Pebble Parameters
1. For parameters like 'density', 'radius', etc., `setPebbles` reads the input value as a `Number` and updates the corresponding property on the `pebbles` object if it exists and the value is finite.
2. `setPebbleSize` reads the input value, divides it by 100, and updates the `size` array, ensuring symmetry if one side is changed.
3. `setPebbleColor` reads the hex value from the input and converts it using `fromHex` before setting `p.color`.

### Toggling Pebble Layers
1. `togglePebbleLayer` checks if `pebbles` exists.
2. If the layer index `i` is already in `p.layers`, it is filtered out; otherwise, it is added to `p.layers` and the array is sorted numerically.

## Changing it
### Modifying Pebble Density or Radius
1. Update the logic within `setPebbles` to handle new keys or validation rules for the specified parameters.
2. Ensure the input element type matches the expected numeric input for the relevant UI control.

### Changing Pebble Size Calculation
1. Modify `setPebbleSize` to alter how the input value is scaled (currently divided by 100) or how the symmetry constraint is enforced between `size[0]` and `size[1]`.

## Contracts & pitfalls
- The `pebbles` object must be a valid `TerrainPebblesBehaviour` instance before any setter methods (`setPebbles`, `setPebbleSize`, `setPebbleColor`) are called; otherwise, the operation is skipped.
- `setPebbleSize` assumes that if one size is changed, the other size should be updated to the same value if the initial sizes were not equal.
- `togglePebbles` relies on `stonyLayers(this.state.terrain)` correctly providing the initial layer configuration when the behaviour is first added.

## Configuration
No configuration.
