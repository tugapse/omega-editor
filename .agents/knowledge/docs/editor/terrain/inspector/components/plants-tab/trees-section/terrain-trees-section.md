# TerrainTreesSection (`src/editor/terrain/inspector/components/plants-tab/trees-section/terrain-trees-section.ts`)

This component manages the toggling and configuration of tree vegetation behaviour within the terrain inspector panel.

## Look here to
- How do I toggle the `TerrainVegetationBehaviour` on or off for the terrain entity?
- Where do I update the density, woods, open, seed, or drawDistance properties of the tree behaviour?
- How should I update the drawing options like `roundLight` or `impostors`?
- Where is the logic to handle brush changes from the terrain brush controls?
- How do I provide a new set of terrain prop entries to the tree behaviour?

## Not here
- The definition of `TerrainVegetationBehaviour` itself: found in `omega-game-engine`.
- The overall state management of the terrain inspector: handled by `TerrainInspectorStateService` ([../../../terrain-inspector.state.md](/src/editor/terrain/inspector/components/plants-tab/terrain-inspector.state.md)).
- The implementation of the terrain brush controls: found in `../../shared/terrain-brush-controls/terrain-brush-controls.ts`.

## How it works
### Toggling Trees
1. Call `toggleTrees()`: Checks if `this.state.terrain.parent` exists.
2. If `this.trees` (the current behaviour) exists, call `entity.removeBehaviour(had)`.
3. If `this.trees` does not exist, create a new `TerrainVegetationBehaviour` instance, set `t.autoFill = false`, and call `entity.addBehaviour(t)`.
4. Call `this.state.notifySceneUpdated()` to reflect the change.

### Setting Tree Properties
1. Call `setTrees(key, e)`: Retrieves `this.trees`. If present, it updates the property specified by `key` (e.g., 'density') using the numeric value from the input element `e.target`.
2. Call `setTreeOption(key, e)`: Retrieves `this.trees`. If present, it updates the boolean property specified by `key` (e.g., 'roundLight') using the checked state of the input element `e.target`.
3. If `setTreeOption` is called, call `this.state.notifySceneEdited()`.

### Handling Brush Input
1. Call `onBrushChange(e)`: Passes the received `BrushChangeEvent` to `this.state.setBrushValue(e.key, e.value)`.

### Updating Prop Library Entries
1. Call `setEntries(entries)`: Retrieves `this.state.trees`. If present, it sets `b.entries` to the provided `entries` array and calls `this.state.notifySceneEdited()`.

## Changing it
### Changing Tree Growth Behavior
1. Modify `toggleTrees()`: Adjust the logic within the `else` block to change the default value of `t.autoFill` when a new `TerrainVegetationBehaviour` is created.
2. Ensure `TerrainVegetationBehaviour` constructor accepts necessary parameters if the signature changes.

### Modifying Property Update Logic
1. Change the allowed keys in `setTrees`: Update the union type `'density' | 'woods' | 'open' | 'seed' | 'drawDistance'` in `setTrees` to include new configurable properties.
2. Update the corresponding HTML template bindings to use the new keys.

## Contracts & pitfalls
- `toggleTrees()` relies on `this.state.terrain.parent` existing to perform behaviour modifications.
- `setTrees` and `setTreeOption` assume `this.trees` is a valid, mutable `TerrainVegetationBehaviour` instance retrieved from `this.state.trees`.
- `setTrees` expects the input value from the event target to be convertible to a `Number`.
- `onBrushChange` relies on `BrushChangeEvent` containing valid `key` and `value` pairs for `this.state.setBrushValue`.

## Configuration
No configuration.
