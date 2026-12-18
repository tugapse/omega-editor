# TerrainTreesSection (`src/editor/terrain/inspector/components/plants-tab/trees-section/terrain-trees-section.ts`)

This component manages the toggling and configuration of tree vegetation behaviour within the terrain inspector panel.

## Look here to
- How do I toggle the `TerrainVegetationBehaviour` for trees on the terrain entity?
- Where do I update the density, woods, open, or seed configuration for the tree behaviour?
- How is the terrain brush change reflected in the tree configuration?
- How can I provide a new set of `TerrainPropEntry` for the tree behaviour?

## Not here
- The overall terrain inspector state management: handled by [TerrainInspectorStateService](/src/editor/terrain/inspector/terrain-inspector.state.md).
- The UI component for toggling panels: [InpectorTogglePanel](/src/editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md).
- The directive used for range input: [RangeFillDirective](/src/editor/shared/directives/range-fill.directive.md).

## How it works
### Toggling Tree Behaviour
1. Check if a parent entity exists on the terrain via `this.state.terrain.parent`.
2. Check if `this.trees` (the current `TerrainVegetationBehaviour`) exists.
3. If `this.trees` exists, call `entity.removeBehaviour(had)` to remove it.
4. If `this.trees` does not exist, create a new `TerrainVegetationBehaviour` instance using `new TerrainVegetationBehaviour(this.state.terrain.gl)`.
5. Set the new behaviour's `autoFill` property to `false`.
6. Call `entity.addBehaviour(t)` to add the new behaviour.
7. Call `this.state.notifySceneUpdated()` to notify the scene of the change.

### Setting Tree Configuration
1. Retrieve the current tree behaviour instance using `this.trees`.
2. If the instance exists, update the specific property (`key`) on the instance using the value from the input event target.

### Handling Brush Change
1. Receive a `BrushChangeEvent` via `onBrushChange`.
2. Call `this.state.setBrushValue(e.key, e.value)` to update the terrain inspector state.

### Setting Tree Entries
1. Retrieve the current tree behaviour instance using `this.trees`.
2. If the instance exists, set its `entries` property to the provided `entries` array.
3. Call `this.state.notifySceneEdited()` to notify the scene of the edit.

## Changing it
### Modifying Tree Growth Logic (Auto-fill)
1. Locate `toggleTrees()` method.
2. Change the line `t.autoFill = false;` to the desired growth logic (e.g., `t.autoFill = true;`).
3. Ensure the `TerrainVegetationBehaviour` constructor call remains consistent with the required GL context.

### Changing Allowed Configuration Properties
1. Update the type literal in the `setTrees` method signature: `key: 'density' | 'woods' | 'open' | 'seed'`.
2. If adding a new property, ensure the corresponding property exists and is accessible on the `TerrainVegetationBehaviour` instance.

## Contracts & pitfalls
- The `toggleTrees` method assumes `this.state.terrain.parent` is the entity upon which behaviours must be added or removed.
- When creating a new tree behaviour, it is explicitly configured with `autoFill = false`, meaning it only grows where painted, not across the entire layer.
- The `setTrees` method expects the input event target to be an `HTMLInputElement` to correctly parse the configuration value as a `Number`.
- The `setEntries` method relies on the tree behaviour (`b`) already existing; if it is null/undefined, the update is silently skipped.

## Configuration
No configuration.
