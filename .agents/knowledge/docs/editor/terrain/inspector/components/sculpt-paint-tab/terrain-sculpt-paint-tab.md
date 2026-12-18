# TerrainSculptPaintTab (`src/editor/terrain/inspector/components/sculpt-paint-tab/terrain-sculpt-paint-tab.ts`)

This component manages the user interface elements for terrain sculpting and painting operations within the inspector panel, including tool selection, brush controls, and baking actions.

## Look here to
- Which tools are available for terrain sculpting (e.g., raise, smooth, stamp)?
- How do I change the active stamp shape for painting operations?
- Where is the logic to execute terrain baking rules?
- How is the current terrain layer selected for painting?
- How does the component update the terrain state based on brush input?

## Not here
- The definition of terrain tools: found in [editor/terrain/tools/terrain-edit.behaviour.md](/editor/terrain/tools/terrain-edit.behaviour.md).
- The implementation of the InspectorSubsection control: found in [editor/inspectors/controls/inspector-subsection/inspector-subsection.md](/editor/inspectors/controls/inspector-subsection/inspector-subsection.md).
- The implementation of the RangeFillDirective: found in [editor/shared/directives/range-fill.directive.md](/editor/shared/directives/range-fill.directive.md).

## How it works
### Initializing the UI State
1. The component is initialized with a `TerrainInspectorStateService` instance.
2. It exposes predefined arrays, `sculptTools` and `stamps`, defining the available options for the UI.

### Updating Terrain State from UI Inputs
1. `setStep(e)`: Reads the value from an input element event `e`, converts it to a number, and updates `this.state.step`, followed by calling `this.state.publish()`.
2. `setStamp(shape)`: Updates `this.state.stampShape` with the provided `shape`, followed by calling `this.state.publish()`.
3. `onBrushChange(e)`: Receives a `BrushChangeEvent` `e`, calls `this.state.setBrushValue(e.key, e.value)` to update the state, and implicitly relies on state publishing elsewhere.
4. `pickLayer(i)`: Sets `this.state.layer` to the index `i`. It enforces that if the current tool is not "paint", it is explicitly set to "paint" before calling `this.state.publish()`.

### Executing Terrain Operations
1. `bake()`: Calls `this.state.terrain.bakeRules()` to execute terrain baking rules.
2. `clearPainting()`: Calls `this.state.terrain.clearPainting()` to clear ongoing painting operations.

## Changing it
### Modifying available sculpting tools
1. Update the `sculptTools` array in `TerrainSculptPaintTab`.
2. Ensure the new tool ID corresponds to a valid `TerrainTool` defined in [editor/terrain/tools/terrain-edit.behaviour.md](/editor/terrain/tools/terrain-edit.behaviour.md).
3. Update the corresponding label text using `tr()` if necessary.

### Adding a new stamp shape
1. Add a new entry to the `stamps` array in `TerrainSculptPaintTab`, providing a `StampShape` ID and a label via `tr()`.

## Contracts & pitfalls
- The component relies on `TerrainInspectorStateService` to hold and publish all state changes; direct state manipulation outside of provided methods bypasses UI updates.
- `pickLayer(i)` enforces that the tool becomes "paint" if it wasn't already, which is a specific business rule for layer selection.
- The `setStep` method assumes the input element `e.target` is an `HTMLInputElement` and that its value can be safely parsed as a number.

## Configuration
No configuration.
