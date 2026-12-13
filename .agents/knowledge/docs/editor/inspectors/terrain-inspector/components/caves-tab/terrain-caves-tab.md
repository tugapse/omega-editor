# TerrainCavesTab (`src/editor/inspectors/terrain-inspector/components/caves-tab/terrain-caves-tab.ts`)

This component manages the user interface for creating, editing, and manipulating cave structures within the terrain inspection tool.

## Look here to
- How do I change the available cave modes (create, edit, pit, fill)?
- Where is the logic to finalize a cave draft into the actual terrain?
- How can I modify the properties of a selected cave node (like radius or depth)?
- Which functions control the transition between cave drawing modes?

## Not here
- The definition of `CaveMode` or `CaveNodeKind`: defined in `@editor/behaviours/scene-editor/terrain-edit.behaviour.ts`.
- The implementation details of the terrain application: handled by `TerrainInspectorStateService` and `TerrainEditBehaviour`.
- The UI component for toggling panels: located in [editor/components/inpector-toggle-panel/inpector-toggle-panel.md](/editor/components/inpector-toggle-panel/inpector-toggle-panel.md).
- The directive for range filling: located in [editor/directives/range-fill.directive.ts](/editor/directives/range-fill.directive.ts).

## How it works
### Initializing the Tab
1. The component initializes by accessing `TerrainInspectorStateService` to read the current state, including the active `cave` draft.
2. It exposes predefined lists of `caveModes` and `caveKinds` for UI selection.

### Changing Cave Mode
1. A user calls `setCaveMode(mode)` to select a mode.
2. The component checks if the mode is the same as the current mode; if so, `this.state.tool` is set to `null` (no tool active).
3. Otherwise, `this.cave.mode` is set to the new mode, `resetDraft()` is called, and `this.state.tool` is set to `'cave'`.
4. `this.state.publish()` is called to notify listeners of the state change.

### Applying a Cave Draft
1. `applyCave()` is called to commit the current draft.
2. It first checks if `this.cave.draft.nodes` is empty; if so, it returns early.
3. `draftToCave()` is called, using `TerrainEditBehaviour.caveSpace(this.state.terrain)` to transform the draft into a final cave structure (`cave`) and determine replacements (`replaces`).
4. `this.state.terrain.applyCave(cave, replaces)` applies the changes to the terrain state.
5. `resetDraft()` is called to clear the current draft.

### Resetting the Draft
1. `resetDraft()` is called to clear the current cave draft.
2. It creates a new draft using `emptyCaveDraft()`, initializing it with the current `rough` value and a new random seed.

## Changing it
### Changing the Cave Modes Available
1. Modify the `caveModes` array in `TerrainCavesTab`.
2. Ensure any new mode is correctly mapped to a `CaveMode` enum value.
3. Update the corresponding label using `tr('cave.new_mode')` if localization is required.

### Modifying Cave Node Properties
1. To change how a specific node property (like 'r' or 'depth') is updated, modify the `setCaveNode(key, e)` method.
2. Ensure the input element's value is correctly parsed as a `Number`.
3. If the property change needs to trigger a state update outside the draft, modify the call to `this.state.setBrushValue()`.

### Implementing a New Cave Action
1. Add a new entry to `caveModes` or `caveKinds` as appropriate.
2. Implement the corresponding handler method (e.g., `applyNewCaveAction()`).
3. Determine if the action requires calling `resetDraft()` or if it should modify the existing draft.

## Contracts & pitfalls
- `applyCave()` relies on `draftToCave` correctly interpreting the current `this.cave.draft` structure against the terrain provided by `this.state.terrain`.
- `resetDraft()` uses a random seed (`Math.floor(Math.random() * 1e6)`), which means repeated calls without external seeding will result in non-deterministic initial drafts.
- `setCaveNode` assumes the input element is an `HTMLInputElement` and that its value can be safely converted to a `Number`.
- `caveDrawing` getter relies on `this.state.tool` being set to `'cave'` when drawing is intended.

## Configuration
No configuration.
