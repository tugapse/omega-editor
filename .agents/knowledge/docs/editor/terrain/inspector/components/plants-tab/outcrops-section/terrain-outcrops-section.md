# TerrainOutcropsSection (`src/editor/terrain/inspector/components/plants-tab/outcrops-section/terrain-outcrops-section.ts`)

This component manages the visual and behavioral settings for rock outcrops on the terrain, specifically within the Plants tab of the terrain inspector.

## Look here to
- How do I enable or disable the `TerrainOutcropsBehaviour` on the terrain entity?
- Where can I adjust numerical properties like 'density', 'radius', or 'seed' for outcrops?
- How is the active layer state managed for outcrop layers?
- How do I update the texture visibility for the outcrops?
- Where is the terrain color set for the outcrops?
- How should I update the library of terrain properties used by the outcrops?

## Not here
- The definition of `TerrainOutcropsBehaviour` itself: this is managed by `omega-game-engine`.
- The overall terrain inspector state management: handled by `TerrainInspectorStateService` ([../../../terrain-inspector.state.md](/src/editor/terrain/inspector/terrain-inspector.state.md)).
- The structure of the terrain layers: referenced via `this.state.layers`.

## How it works
### Toggling Outcrops Behaviour
1. Call `toggleOutcrops()`: Checks if `this.state.terrain.parent` exists.
2. If `outcrops` exists, `entity.removeBehaviour(had)` is called.
3. If `outcrops` does not exist, `entity.addBehaviour(new TerrainOutcropsBehaviour(this.state.terrain.gl))` is called.
4. `this.state.notifySceneUpdated()` is called to reflect the change.

### Setting Numerical Properties
1. Call `setOutcrops(key, e)`: Retrieves the `TerrainOutcropsBehaviour` instance (`o`).
2. Parses the input value `v` as a `Number`.
3. If `o` exists and `v` is finite, `o[key] = v` is executed.

### Setting Outcrop Pair Properties (Size/Slope)
1. Call `setOutcropPair(key, end, e)`: Retrieves the `TerrainOutcropsBehaviour` instance (`o`).
2. Parses the input value `v` as a `Number`.
3. If `o` exists and `v` is finite, it copies the existing pair `[number, number]`.
4. It sets the specified `end` index to `v`.
5. It enforces ordering: if `pair[0] > pair[1]`, it sets the other index to `v`.
6. `o[key]` is updated with the modified pair.

### Toggling Layer State
1. Call `toggleOutcropLayer(i)`: Retrieves the `TerrainOutcropsBehaviour` instance (`o`).
2. If `o` exists, it checks if the layer index `i` is in `o.layers`.
3. If present, it filters `i` out of `o.layers`.
4. If absent, it adds `i` to `o.layers` and sorts the array numerically.

### Setting Outcrop Color
1. Call `setOutcropColor(e)`: Retrieves the `TerrainOutcropsBehaviour` instance (`o`).
2. If `o` exists, it converts the input hex string to RGB using `HexColor.toRgb((e.target as HTMLInputElement).value)` and sets `o.color`.

### Updating Terrain Brush State
1. Call `onBrushChange(e)`: Passes the `key` and `value` from the `BrushChangeEvent` to `this.state.setBrushValue(e.key, e.value)`.

## Changing it
### Modifying numerical property update logic
1. Modify `setOutcrops()` to handle non-finite values differently, perhaps by logging a warning instead of silently failing.
2. Ensure the input element type matches the expected numeric input for the specific property key.

### Changing the pair ordering logic
1. Modify `setOutcropPair()` to change the ordering rule (e.g., allow `pair[0] > pair[1]`) or change which index is updated when the order is violated.
2. Verify that the change is reflected correctly in the `TerrainOutcropsBehaviour` instance.

## Contracts & pitfalls
- `setOutcrops` requires the input element to be an `HTMLInputElement` for value extraction.
- `setOutcropPair` relies on the assumption that `o[key]` is an array of exactly two numbers (`[number, number]`) when it is retrieved.
- `toggleOutcrops` relies on `this.state.terrain.parent` existing to perform behaviour manipulation.
- `setOutcropColor` relies on `HexColor.toRgb` successfully parsing the input string from the color input element.

## Configuration
No configuration.
