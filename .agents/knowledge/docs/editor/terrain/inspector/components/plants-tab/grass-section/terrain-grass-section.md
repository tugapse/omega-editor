# TerrainGrassSection (`src/editor/terrain/inspector/components/plants-tab/grass-section/terrain-grass-section.ts`)

This component manages the configuration and display of grass behavior properties within the terrain inspector's Plants tab.

## Look here to
- How do I toggle the grass behavior on the terrain entity?
- Where can I modify the density, radius, or patches of the applied grass behavior?
- How do I add or remove specific grass kind presets to the current grass behavior?
- What is the process for updating the terrain prop library entries for grass?
- How is the currently open grass kind configuration tracked?

## Not here
- The definition of `TerrainGrassBehaviour` or `GrassKind` is in `omega-game-engine`.
- The state management for the inspector is handled by `TerrainInspectorStateService` ([../../../terrain-inspector.state.md]).
- The visual representation of icons is handled by `Icon` ([app/components/icon/icon.md]).

## How it works
### Toggling Grass Behavior
1. Call `toggleGrass()`: Checks if `this.state.terrain.parent` exists.
2. If grass exists (`this.grass` is truthy): Calls `entity.removeBehaviour(had)` on the parent entity and resets `openKind` to -1.
3. If no grass exists: Creates a new `TerrainGrassBehaviour` instance, initializes its `kinds` with a clone of `GRASS_PRESETS[0]`, sets `autoFill` to `false`, and calls `entity.addBehaviour(g)`.
4. Calls `this.state.notifySceneUpdated()` regardless of the action.

### Setting Grass Properties
1. Call `setGrass(key, e)`: Retrieves `this.grass`. If present, it updates the corresponding property (`density`, `radius`, or `patches`) on the grass behavior object using the numeric value from the input event target.

### Adding/Removing Grass Kinds
1. To add a kind: Call `addGrassKind(preset)`. If `this.grass` exists, it appends a clone of the `preset` to `g.kinds` and sets `openKind` to the new last index.
2. To remove a kind: Call `removeGrassKind(i)`. If `this.grass` exists and has more than one kind, it filters the `g.kinds` array, removing the element at index `i`, and resets `openKind` to -1.

### Modifying Specific Kind Properties
1. To set numerical properties: Call `setKindNumber(i, key, e)`. If `g.kinds[i]` exists, it creates a new object merging the existing kind data with the new numeric property value and reassigns it to `g.kinds[i]`.
2. To set color properties: Call `setKindColor(i, key, e)`. If `g.kinds[i]` exists, it creates a new object merging the existing kind data with the RGB representation of the hex value from the input event target and reassigns it to `g.kinds[i]`.
3. To set the name: Call `setKindName(i, e)`. If `g.kinds[i]` exists, it updates the `name` property of the kind object using the input event target value.

### Handling External Changes
1. On brush change: Call `onBrushChange(e)`, which delegates the update to `this.state.setBrushValue(e.key, e.value)`.
2. On library update: Call `setEntries(entries)`, which updates `b.entries` on the grass behavior and calls `this.state.notifySceneEdited()`.

## Changing it
### Changing Grass Behavior Defaults
1. Modify the initial state when grass is added: Update the logic inside `toggleGrass()` where `g.kinds = [structuredClone(GRASS_PRESETS[0])]` to use a different preset or default structure.
2. Ensure `this.state.notifySceneUpdated()` is called after any modification to the grass behavior to reflect changes in the scene.

### Adding New Grass Kind Properties
1. Extend the type definitions for `GrassKind` in `omega-game-engine`.
2. Implement a new setter method in `TerrainGrassSection` (e.g., `setKind[NewProp]`) mirroring `setKindNumber` or `setKindColor`, ensuring it correctly handles the input event and updates the structure of `g.kinds[i]`.

## Contracts & pitfalls
- `toggleGrass()` assumes `this.state.terrain.parent` is the correct entity to modify; failure to find it results in no action.
- `removeGrassKind(i)` enforces that at least one grass kind must remain (`g.kinds.length <= 1` check).
- All setters (`setGrass`, `setKindNumber`, etc.) rely on the input event target being an `HTMLInputElement` and successfully parsing its value as a number or string.
- `setKindNumber` and `setKindColor` explicitly create new objects (`{ ...g.kinds[i], ... }`) and reassign the array (`g.kinds = [...g.kinds]`), which is necessary for Angular change detection to pick up the mutation.

## Configuration
No configuration.
