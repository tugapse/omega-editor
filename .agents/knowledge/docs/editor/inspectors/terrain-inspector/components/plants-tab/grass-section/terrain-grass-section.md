# TerrainGrassSection (`src/editor/inspectors/terrain-inspector/components/plants-tab/grass-section/terrain-grass-section.ts`)

This component manages the configuration and toggling of `TerrainGrassBehaviour` instances within the terrain inspector's Plants tab, allowing users to define and modify grass presets.

## Look here to
- How do I toggle the presence of `TerrainGrassBehaviour` on a terrain entity?
- Where do I modify the density, radius, or patches settings for the grass behaviour?
- How can I add or remove specific `GrassKind` presets to the current grass behaviour?
- Where is the logic to update specific properties (like height or color) for an individual grass kind?
- How does this component react to changes from the terrain brush controls?

## Not here
- The definition of `TerrainGrassBehaviour` or `GrassKind` itself is in `omega-game-engine`.
- The state management for the inspector is handled by `TerrainInspectorStateService` ([../../../terrain-inspector.state.md](/src/editor/inspectors/terrain-inspector/components/plants-tab/grass-section/terrain-grass-section.ts)).
- The visual representation of icons is handled by `Icon` ([app/components/icon/icon.md](/src/app/components/icon/icon.ts)).

## How it works
### Toggling Grass Behaviour
1. The component checks if `this.state.terrain.parent` (the entity) exists.
2. If `this.grass` exists (grass is active), `entity.removeBehaviour(had)` is called, and `this.openKind` is reset.
3. If `this.grass` does not exist, a new `TerrainGrassBehaviour` is created using `this.state.terrain.gl`, initialized with the first preset from `GRASS_PRESETS`, and added to the entity via `entity.addBehaviour(g)`.
4. `this.state.notifySceneUpdated()` is called regardless of the outcome.

### Setting Grass Global Parameters
1. `setGrass` receives an event and accesses `this.grass`.
2. It updates the corresponding property (`density`, `radius`, or `patches`) on the grass behaviour object using the parsed numeric value from the input element.

### Adding/Removing Grass Kinds
1. `addGrassKind` appends a clone of the provided `preset` to `g.kinds` and updates `this.openKind`.
2. `removeGrassKind` filters the `g.kinds` array, ensuring at least one kind remains, and resets `this.openKind`.

### Modifying Individual Grass Kind Properties
1. `setKindNumber` updates a numeric property (`height`, `width`, `weight`, `tipAmount`) on the specified kind by spreading the existing kind and overriding the target key with the parsed numeric value.
2. `setKindColor` updates color properties (`color`, `tipColor`) by using `fromHex` on the input value.
3. `setKindName` updates the `name` property of the specified kind using the input value.

### Handling Brush Changes
1. `onBrushChange` receives a `BrushChangeEvent` and calls `this.state.setBrushValue(e.key, e.value)` on the state service.

## Changing it
### Modifying Grass Behaviour Initialization
1. Change the default preset used when grass is first added by modifying the line `g.kinds = [structuredClone(GRASS_PRESETS[0])];` within `toggleGrass`.
2. If the default preset needs to be configurable, update `TerrainInspectorStateService` ([../../../terrain-inspector.state.md](/src/editor/inspectors/terrain-inspector/components/plants-tab/grass-section/terrain-grass-section.ts)) to expose a default preset ID/data.

### Changing Grass Property Update Logic
1. To change how numeric properties are updated, modify `setGrass` and ensure the input element is correctly cast to `HTMLInputElement` and its value is parsed as a `Number`.
2. To change how color is parsed, modify `setKindColor` and potentially the `fromHex` utility function ([../../../terrain-inspector.utils.ts](/src/editor/inspectors/terrain-inspector/components/plants-tab/grass-section/terrain-grass-section.ts)).

## Contracts & pitfalls
- The component relies on `this.state.terrain.parent` existing to modify the entity; if it is null, `toggleGrass` exits silently.
- `setKindNumber` and `setKindColor` rely on the input element being a valid HTML input whose value can be parsed as a number or hex string.
- `removeGrassKind` enforces a minimum of one grass kind must remain in the behaviour.
- State updates are propagated via `this.state.notifySceneUpdated()`, which is the expected mechanism for external systems to react to changes.

## Configuration
No configuration.
