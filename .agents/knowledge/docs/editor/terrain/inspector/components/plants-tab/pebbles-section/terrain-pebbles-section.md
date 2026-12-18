# TerrainPebblesSection (`editor/terrain/inspector/components/plants-tab/pebbles-section/terrain-pebbles-section.ts`)

This component manages the visual and behavioral configuration for pebble/stone terrain features within the terrain inspector panel.

## Look here to
- How do I enable or disable the `TerrainPebblesBehaviour` on the terrain entity?
- Where can I modify numerical properties like 'density' or 'radius' of the pebbles behaviour?
- How is the pebble color set using a hex input?
- How do I change the active terrain layers displayed in the pebble configuration?
- Where is the list of available terrain layers for the pebble chips derived from?
- How should I update the pebble behaviour with a new set of terrain properties?

## Not here
- The definition of `TerrainPebblesBehaviour` or `PebbleTiles` is in `omega-game-engine`.
- The overall terrain inspector state management is handled by `TerrainInspectorStateService` ([../../../terrain-inspector.state.md](/editor/terrain/inspector/components/plants-tab/pebbles-section/terrain-inspector.state.md)).
- The structure of `TerrainPropEntry` is defined in `omega-game-engine`.

## How it works
### Toggling Pebbles Behaviour
1. Call `togglePebbles()`.
2. Check if `this.state.terrain.parent` (the entity) exists.
3. Check if `this.pebbles` (the current behaviour) exists:
    a. If yes, call `entity.removeBehaviour(had)`.
    b. If no, create a new `TerrainPebblesBehaviour` using `this.state.terrain.gl`, set its `layers` using `PebbleTiles.stonyLayers(this.state.terrain)`, ensure `p.layers` is not empty (defaulting to `[0]` if necessary), and call `entity.addBehaviour(p)`.
4. Call `this.state.notifySceneUpdated()`.

### Setting Pebble Properties
1. To set a numerical property (e.g., 'density'): Call `setPebbles(key, e)`, which parses the input value `v` and sets `p[key] = v` if `p` exists and `v` is finite.
2. To set pebble size: Call `setPebbleSize(end, e)`, which parses the input value `v` (divided by 100), updates the corresponding size in `p.size`, and enforces symmetry if `size[0] > size[1]`.
3. To set pebble color: Call `setPebbleColor(e)`, which uses `HexColor.toRgb()` on the input value and sets `p.color`.

### Layer Management
1. To generate layer selection items: Call `layerItems(p)`, which maps `this.state.layers` to `ChipToggleItem` objects, setting `active` based on whether the layer index `i` is in `p.layers`.
2. To toggle a layer: Call `togglePebbleLayer(i)`, which either removes index `i` from `p.layers` or adds it (and sorts the array) if it is not present.

### Updating Terrain Brush State
1. Call `onBrushChange(e)`, which passes the `key` and `value` from the `BrushChangeEvent` to `this.state.setBrushValue()`.

### Updating Prop Library Entries
1. Call `setEntries(entries)`, which sets `b.entries = entries` on the pebble behaviour `b` (if it exists) and then calls `this.state.notifySceneEdited()`.

## Changing it
### Modifying Pebble Behaviour Parameters
1. Update the logic within `setPebbles` if new numerical properties need to be supported, ensuring the `key` union type is updated.
2. If the input element type changes, update the casting logic in `setPebbles` and `setPebbleSize`.

### Changing Layer Toggling Logic
1. Modify `togglePebbleLayer(i)` if the layer addition/removal logic needs to change (e.g., enforcing a different sort order or handling edge cases).

### Integrating New Prop Entries
1. If a new type of terrain property needs to be managed, update the `TerrainPropEntry` structure in `omega-game-engine` and ensure `setEntries` correctly handles the new data structure.

## Contracts & pitfalls
- `setPebbles` assumes the input element is an `HTMLInputElement` and that the resulting value can be converted to a finite number.
- `setPebbleSize` enforces a specific size relationship: if one size is changed, the other size is adjusted to maintain symmetry (`size[0] > size[1]` check).
- `togglePebbles` relies on `this.state.terrain.parent` existing before attempting to add or remove a behaviour.
- `layerItems` assumes `this.state.layers` is the authoritative source for layer names and order.

## Configuration
No configuration.
