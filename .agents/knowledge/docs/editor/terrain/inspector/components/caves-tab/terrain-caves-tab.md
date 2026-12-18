# TerrainCavesTab (`src/editor/terrain/inspector/components/caves-tab/terrain-caves-tab.ts`)

This component manages the user interface for creating, editing, and manipulating cave structures within the terrain inspector panel.

## Look here to
- How to change the available cave interaction modes (create, edit, pit, fill).
- Where to modify the list of cave node types (entrance, tunnel, chamber).
- How to trigger the application of a cave draft to the terrain, or reset the draft.
- Where to update specific properties like 'r' or 'depth' on a selected cave node.
- How to control the brush radius or pit depth during pit operations.

## Not here
- The definition of cave modes or node kinds: defined in `@editor/terrain/tools/terrain-edit.behaviour.ts` and `omega-game-engine`.
- The logic for applying the cave to the terrain: handled by `TerrainEditBehaviour.caveSpace` and `this.state.terrain.applyCave`.
- The UI component for toggling inspectors: located in [editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md](/editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md).
- The logic for filling ranges: handled by the `RangeFillDirective` ([editor/shared/directives/range-fill.directive.md](/editor/shared/directives/range-fill.directive.md)).

## How it works
### Initializing State
1. The component initializes by receiving `TerrainInspectorStateService` via the constructor.
2. It exposes read-only lists `caveModes` and `caveKinds` defining available interaction types.

### Setting Cave Mode
1. `setCaveMode(mode)` is called to change the active cave mode.
2. It checks if the tool is already "cave" and the mode is the same; if so, `this.state.tool` remains unchanged.
3. `resetDraft()` is called to clear the current draft.
4. `this.state.tool` is set to "cave" (unless the mode was unchanged), and `this.state.publish()` is called.

### Editing Cave Nodes
1. `setCaveNode(key, e)` updates a specific property ('r' or 'depth') of the `caveNode` based on input event data.
2. `setCaveRough(e)` updates the draft's roughness property using input event data.
3. `setPitRadius(e)` updates the brush radius via `this.state.setBrushValue("radius", ...)`.
4. `setPitDepth(e)` updates the `cave.pitDepth` property.
5. `deleteCaveNode()` calls `CaveDrafts.removeNode` to remove the selected node.

### Applying Cave Changes
1. `applyCave()` is called to commit the draft.
2. It checks if `this.cave.draft.nodes` is empty; if so, it returns early.
3. `CaveDrafts.toCave` converts the draft into a cave structure, using `TerrainEditBehaviour.caveSpace(this.state.terrain)` for context.
4. `this.state.terrain.applyCave(cave, replaces)` applies the changes to the terrain state.
5. `resetDraft()` is called to start a new draft.

### Resetting Draft
1. `resetDraft()` creates a new draft using `CaveDrafts.empty`, preserving the current roughness and generating a new random seed.

## Changing it
### Changing available Cave Modes
1. Modify the `caveModes` array in `TerrainCavesTab`.
2. Ensure any UI elements consuming `caveModes` are updated to reflect the change.

### Adding a new Cave Node Kind
1. Add a new entry to the `caveKinds` array in `TerrainCavesTab`.
2. Verify that the corresponding `CaveNodeKind` enum value is correctly defined in `omega-game-engine`.

### Modifying Cave Application Logic
1. Change the logic inside `applyCave()` if the conversion from draft to cave requires different parameters.
2. Ensure that `TerrainEditBehaviour.caveSpace` is correctly passed the current terrain state from `this.state.terrain`.

## Contracts & pitfalls
- The component relies on `this.state.cave.draft.selected` being a valid index into `this.cave.draft.nodes` when accessing `caveNode`.
- `setCaveNode` assumes the input element from the event `e` is an `HTMLInputElement` and that its value can be parsed as a `Number`.
- `applyCave` relies on `CaveDrafts.toCave` correctly interacting with `TerrainEditBehaviour.caveSpace` to generate the necessary `replaces` object for terrain application.
- `resetDraft` relies on `CaveDrafts.empty` correctly accepting the existing roughness and generating a new random seed.

## Configuration
No configuration.
