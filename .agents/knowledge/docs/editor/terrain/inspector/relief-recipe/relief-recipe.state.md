# ReliefRecipeState (`src/editor/terrain/inspector/relief-recipe/relief-recipe.state.ts`)

This class manages the state of a relief recipe when it is actively being viewed or edited within the terrain inspector, tracking recipe data, selections, and file status.

## Look here to
- How do I access the currently selected `ReliefRecipe` or `LayerShape` in the inspector?
- Where is the logic to load a recipe from a file or create a new one?
- How is the shape gizmo synchronized with the state when editing a painted shape?
- What triggers the `changed$` observable when recipe data is modified?
- How does the `apply()` method execute the recipe onto the terrain?

## Not here
- The definition of `ReliefRecipe`, `ReliefLayer`, or `LayerShape`: found in [editor/terrain/relief/layers/layer-types.md](/editor/terrain/relief/layers/layer-types.md).
- The implementation details of terrain modification jobs: found in [editor/terrain/jobs/layers-job.md](/editor/terrain/jobs/layers-job.md).
- The logic for painting a shape map: found in [editor/terrain/relief/layers/painted-map.ts](/editor/terrain/relief/layers/painted-map.ts).

## How it works
### Attaching State
1. `attach()` retrieves the saved `RecipeMemory` associated with the current terrain from the `memory` WeakMap.
2. If memory exists, the instance properties (`recipe`, `arrays`, `file`, etc.) are overwritten using `Object.assign()`.
3. `this.state.shapeTool` is set to the current `this.shapeTool`, and `openRequested()` is called.

### Detaching State
1. `detach()` captures the current state (`recipe`, `arrays`, `file`, etc.) into the `memory` WeakMap, keyed by the terrain behaviour.
2. `this.state.shapeTool` is reset to `NO_SHAPE_TOOL`.
3. If the current tool is "shape", `this.state.setTool(null)` is called.

### Opening a Requested Recipe
1. `openRequested()` checks `this.editorState.requestedRelief()` for a request.
2. If found, the request is cleared, `this.state.tab` is set to "sculpt", and `this.state.setFolded("recipe", false)` is called.
3. `this.open()` is awaited using the request's ID and path.

### Applying the Recipe
1. `apply()` checks if the state is busy or if the recipe has layers.
2. A clone of `this.recipe` and `this.arrays` are prepared.
3. The terrain starts a stroke, and history is saved for all grid cells.
4. `this.state.runJob("layers", new LayersJob(...).steps())` is executed.
5. If the job returns `ok=false`, `terrain.undo()` is called; otherwise, the stroke ends normally.
6. `this.state.notifyHistoryChanged()` and `this.state.notifySceneEdited()` are called.

## Changing it
### Changing how a recipe is modified
1. Call `edit(nextRecipe, keepSelection)` to update `this.recipe`.
2. Ensure `this.dirty` is set to `true` within `edit()`.
3. Call `emit()` to trigger UI updates and tool synchronization.

### Implementing a custom recipe loading flow
1. Modify `openRequested()` to check for alternative sources besides `this.editorState.requestedRelief()`.
2. If a new source is used, ensure `this.editorState.requestedRelief.set(null)` is called to prevent re-triggering.
3. Call `await this.open({ id: req.id, path: req.path })` after fetching the data.

## Contracts & pitfalls
- The `memory` WeakMap relies on `this.state.terrain` being stable during the inspection session; if the terrain object changes identity, the saved state will be lost.
- Changes to `this.recipe` or `this.arrays` must be propagated via `emit()` to ensure `this.state.notifyChanged()` is called.
- When calling `edit()`, if `keepSelection` is false, the layer and shape indices are recalculated based on the new recipe's dimensions.
- The `apply()` method relies on `this.state.runJob` succeeding; failure results in an automatic `terrain.undo()`.

## Configuration
No configuration.
