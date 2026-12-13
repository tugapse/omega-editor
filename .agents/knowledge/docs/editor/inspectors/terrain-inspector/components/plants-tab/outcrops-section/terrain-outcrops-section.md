# TerrainOutcropsSection (`src/editor/inspectors/terrain-inspector/components/plants-tab/outcrops-section/terrain-outcrops-section.ts`)

This component manages the configuration and toggling of `TerrainOutcropsBehaviour` within the Terrain Inspector's Plants tab, allowing users to control rock outcrop properties.

## Look here to
- How do I toggle the `TerrainOutcropsBehaviour` on or off for the current terrain entity?
- Where is the logic to update specific outcrop parameters like 'density' or 'radius'?
- How should I modify the logic for setting paired outcrop values like 'size' or 'slope'?
- How is the active state of terrain layers reflected in the component's UI?
- Where is the handler for updating brush values when interacting with the terrain?

## Not here
- The definition of `TerrainOutcropsBehaviour` itself: found in `omega-game-engine`.
- The implementation of the `TerrainInspectorStateService`: found in `../../../terrain-inspector.state`.
- The rendering logic for the UI elements: found in `./terrain-outcrops-section.html`.

## How it works
### Toggling Outcrops Behaviour
1. Check if `this.state.terrain.parent` (the entity) exists.
2. If `outcrops` exists, call `entity.removeBehaviour(had)`.
3. If `outcrops` does not exist, call `entity.addBehaviour(new TerrainOutcropsBehaviour(this.state.terrain.gl))`.
4. Call `this.state.notifySceneUpdated()` to reflect changes.

### Setting Outcrop Parameters
1. To set scalar values (density, cell, clusters, etc.): Retrieve `this.outcrops` and update the corresponding property using the value parsed from the event target.
2. To set paired values (size, slope): Retrieve `this.outcrops`, copy the pair, update the specified index (`end`), and enforce ordering by updating the other index if the new value violates the `[0] <= [1]` constraint.

### Layer Management
1. To list layers: Map `this.state.layers` to `ChipToggleItem` objects, checking if the layer index is present in `o.layers`.
2. To toggle a layer: If `o` exists, check if the layer index `i` is in `o.layers`; if present, filter it out; otherwise, add it and sort the array.

## Changing it
### Modifying Outcrop Parameter Update Logic
1. Locate `setOutcrops(key: 'density' | 'cell' | 'clusters' | 'sink' | 'seed' | 'radius', e: Event)`.
2. Adjust the validation or assignment logic for the specified `key`.
3. No other files appear to require changes based on this component's logic.

### Changing Outcrop Pair Ordering Rule
1. Modify `setOutcropPair(key: 'size' | 'slope', end: 0 | 1, e: Event)`.
2. Change the condition `if (pair[0] > pair[1])` or the subsequent assignment logic to alter how the pair is maintained.
3. No other files appear to require changes based on this component's logic.

## Contracts & pitfalls
- The component assumes `this.state.terrain.parent` exists before attempting to add or remove behaviours.
- `setOutcrops` requires the input value to be a finite number to update the outcrop property.
- `setOutcropPair` enforces that `o[key][0]` must be less than or equal to `o[key][1]` after modification.
- `toggleOutcrops` relies on `this.state.notifySceneUpdated()` being the correct mechanism to trigger scene updates after behaviour modification.

## Configuration
No configuration.
