# TerrainSculptPaintTab (`src/editor/inspectors/terrain-inspector/components/sculpt-paint-tab/terrain-sculpt-paint-tab.ts`)

This component manages the UI for terrain sculpting and painting tools within the terrain inspector, exposing controls for tool selection, brush settings, and terrain modification actions.

## Look here to
- How to change the list of available terrain sculpting tools (`sculptTools`)?
- Where to set the active terrain stamp shape (`setStamp`)?
- How to trigger a terrain bake operation (`bake`)?
- What controls the current terrain editing step (`setStep`)?
- How to handle changes from the terrain brush controls (`onBrushChange`)?

## Not here
- The definition of terrain tools themselves: referenced via `TerrainTool` from [editor/behaviours/scene-editor/terrain-edit.behaviour.md].
- The structure of the inspector subsections: defined in [editor/components/inspector-components/inspector-subsection/inspector-subsection.md].
- The specific implementation of brush controls: handled by `TerrainBrushControls` component.
- The logic for terrain modification: relies on `TerrainInspectorStateService` and `TerrainReliefGenerator`.

## How it works
### Initialization and Tool Definition
1. The component initializes by defining static arrays, `sculptTools` and `stamps`, which list available tools and stamp shapes, respectively.
2. The constructor injects `TerrainInspectorStateService` to manage the component's state.

### Setting Terrain Step
1. `setStep(e: Event)` is called when an input element changes.
2. It extracts the value from the event target, converts it to a number, and updates `this.state.step`.
3. `this.state.publish()` is called to notify subscribers of the state change.

### Setting Stamp Shape
1. `setStamp(shape: StampShape)` is called when a stamp shape is selected.
2. It updates `this.state.stampShape` with the provided shape.
3. `this.state.publish()` is called to notify subscribers.

### Handling Brush Changes
1. `onBrushChange(e: BrushChangeEvent)` is called when the brush state changes.
2. It calls `this.state.setBrushValue(e.key, e.value)` to update the relevant brush parameter in the state.

### Picking Paint Layer
1. `pickLayer(i: number)` is called when a layer index is selected.
2. It sets `this.state.layer` to the index `i`.
3. It ensures `this.state.tool` is set to `'paint'` if it isn't already.
4. `this.state.publish()` is called to notify subscribers.

### Baking Terrain
1. `bake()` is called to finalize terrain changes.
2. It invokes `this.state.terrain.bakeRules()` on the terrain object held within the state.

### Clearing Painting
1. `clearPainting()` is called to reset painting operations.
2. It invokes `this.state.terrain.clearPainting()` on the terrain object held within the state.

## Changing it
### Modifying the available sculpting tools
1. Update the `sculptTools` array in `TerrainSculptPaintTab`.
2. Ensure the `id` matches a valid `TerrainTool` defined in [editor/behaviours/scene-editor/terrain-edit.behaviour.md].
3. Update the corresponding label via `tr('tool.tool_name')` if necessary.

### Adding a new terrain stamp shape
1. Add a new entry to the `stamps` array in `TerrainSculptPaintTab`.
2. Assign a new `StampShape` ID from `omega-game-engine`.
3. Provide a localized label using `tr('stamp.new_stamp_name')`.

## Contracts & pitfalls
- State mutation relies entirely on `TerrainInspectorStateService` calling `publish()` after any modification (`setStep`, `setStamp`, etc.).
- The `bake()` method assumes that `this.state.terrain` has a functional `bakeRules()` method.
- `pickLayer` enforces that if a layer is picked, the tool is set to `'paint'` if it wasn't already.
- The component uses `ChangeDetectionStrategy.Eager`, meaning state changes are immediately reflected, which is crucial for responsiveness.

## Configuration
No configuration.
