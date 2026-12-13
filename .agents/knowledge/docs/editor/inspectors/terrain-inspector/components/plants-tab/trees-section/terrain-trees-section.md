# TerrainTreesSection (`src/editor/inspectors/terrain-inspector/components/plants-tab/trees-section/terrain-trees-section.ts`)

This component manages the configuration and toggling of `TerrainVegetationBehaviour` within the Terrain Inspector's Plants tab.

## Look here to
- How to toggle the `TerrainVegetationBehaviour` on or off for a terrain entity.
- Where to set specific parameters like 'density', 'woods', 'open', or 'seed' for the trees behaviour.
- How to handle brush input changes when configuring terrain vegetation.
- Which state service holds the current `TerrainVegetationBehaviour` instance.

## Not here
- The definition or implementation of `TerrainVegetationBehaviour` itself (it comes from `omega-game-engine`).
- The UI implementation details of the toggle panel ([editor/components/inpector-toggle-panel/inpector-toggle-panel.md]).
- The logic for range input binding ([editor/directives/range-fill.directive.md]).

## How it works
### Toggling Trees Behaviour
1. `toggleTrees()` is called.
2. It retrieves the parent entity from `this.state.terrain`.
3. If an entity exists, it checks if `this.trees` (the current behaviour) exists.
4. If `this.trees` exists, `entity.removeBehaviour(had)` is called to remove it.
5. If `this.trees` does not exist, a new `TerrainVegetationBehaviour` is created, `autoFill` is set to `false`, and it is added to the entity via `entity.addBehaviour(t)`.
6. Finally, `this.state.notifySceneUpdated()` is called to signal a scene update.

### Setting Tree Parameters
1. `setTrees(key, e)` is called with a key ('density', 'woods', 'open', 'seed') and an event.
2. It retrieves the current `this.trees`.
3. If `this.trees` exists, the corresponding property is updated by parsing the input element's value as a Number: `t[key] = Number((e.target as HTMLInputElement).value);`.

### Handling Brush Changes
1. `onBrushChange(e)` is called with a `BrushChangeEvent`.
2. It calls `this.state.setBrushValue(e.key, e.value)` to update the state service.

## Changing it
### Changing the autoFill logic for new trees
1. Modify the `else` block within `toggleTrees()` to change the initialization of `TerrainVegetationBehaviour`.
2. Ensure the new behaviour is created using `new TerrainVegetationBehaviour(this.state.terrain.gl)`.
3. Update the `autoFill` property as necessary before calling `entity.addBehaviour(t)`.

### Changing the supported tree configuration keys
1. Update the type definition for the `key` parameter in `setTrees` if new keys are added.
2. Update the logic inside `setTrees` to handle the new key, ensuring the input element value is correctly parsed into a Number.

## Contracts & pitfalls
- The component relies on `this.state.terrain.parent` existing before calling `toggleTrees()`; otherwise, it silently returns.
- When adding a new tree behaviour, `autoFill` is explicitly set to `false` in `toggleTrees()`.
- `setTrees` assumes the input element passed in `e` is an `HTMLInputElement` and that its value can be successfully parsed as a Number.
- The component relies on `TerrainInspectorStateService` to manage the lifecycle and state of the behaviour.

## Configuration
No configuration.
