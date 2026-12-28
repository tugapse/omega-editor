# ReliefRecipeState (`src/editor/terrain/inspector/relief-recipe/relief-recipe.state.ts`)

This class manages the state of a relief recipe loaded within the terrain inspector, tracking recipe data, layer/shape selection, and file persistence.

## Look here to
- How do I load a recipe from the explorer into the inspector state?
- Where is the logic to paint a shape onto the terrain map using the gizmo?
- How do I save the current recipe state to a file or create a new one?
- What controls the selection of the active layer and shape in the inspector?
- How is the terrain updated when the recipe is applied?

## Not here
- The definition of `ReliefRecipe`, `LayerShape`, or `ReliefLayer` itself: see [editor/terrain/relief/layers/layer-types.md](/editor/terrain/relief/layers/layer-types.md).
- The core logic for running terrain modification jobs: see [editor/terrain/jobs/layers-job.md](/editor/terrain/jobs/layers-job.md).
- The service managing overall editor state and project context: see [editor/core/editor-state.service.md](/editor/core/editor-state.service.md).

## How it works
### Attaching Recipe State
1. `attach()` retrieves the stored `RecipeMemory` associated with the current terrain from the `memory` WeakMap.
2. If memory exists, the instance properties (`recipe`, `arrays`, `file`, `dirty`, `layer`, `shape`) are overwritten with the stored values.
3. `this.state.shapeTool` is set to the current `this.shapeTool`.
4. `openRequested()` is called to check for and load a recipe requested by the editor state.

### Detaching Recipe State
1. `detach()` captures the current state (`recipe`, `arrays`, `file`, `dirty`, `layer`, `shape`) into the `memory` WeakMap, keyed by the current terrain.
2. `this.state.shapeTool` is reset to `NO_SHAPE_TOOL`.
3. If the current tool is "shape", `this.state.setTool(null)` is called.

### Painting a Shape
1. `paintSelected(u, v, dt, erase)` is called when the shape gizmo is active.
2. It checks if the selected shape (`this.selectedShape`) is of kind "painted".
3. It ensures the corresponding map (`this.arrays[s.blob]`) exists and is correctly sized, creating it if necessary.
4. `PaintedMap.paint` is called to modify the map based on brush parameters derived from `this.state.maskBrush`.
5. If the map changes and `this.dirty` is false, `this.dirty` is set to true, and `this.state.notifyChanged()` is called.

### Applying Recipe to Terrain
1. `apply()` checks if the editor state is busy or if the recipe has no layers; otherwise, it returns.
2. A clone of `this.recipe` and `this.arrays` are prepared.
3. The terrain stroke is started (`terrain.beginStroke("heights")`) and history is saved.
4. `this.state.runJob("layers", new LayersJob(...).steps())` executes the recipe application.
5. Based on the job result (`ok`), `terrain.endStroke()` or `terrain.cancelStroke()` is called.
6. `this.state.notifyHistoryChanged()` and `this.state.notifySceneEdited()` are called.

## Changing it
### Modifying Recipe Persistence Logic
1. Update the structure within `RecipeMemory` if new state variables need to be saved across inspections.
2. Modify `attach()` to correctly load the new state variables from `memory.get(this.state.terrain)`.
3. Modify `detach()` to correctly save the new state variables into `memory.set(this.state.terrain, ...)`.

### Changing Shape Gizmo Behavior
1. Modify the `shapeTool` getter to incorporate new logic for determining the map data when `s?.kind === "painted"`.
2. Update `paintSelected` if the brush parameters (`b.radius`, `b.hardness`, etc.) need to be derived differently from `this.state.maskBrush`.
3. If the shape selection logic changes, update `select()` and `syncTool()`.

### Implementing a New Recipe Type
1. Implement a new recipe creation method (e.g., `useNewRecipe()`) that calls `RecipeEditor.empty()` or a specific factory.
2. Call `this.edit()` after creating the new recipe to update internal state (`recipe`, `dirty`, etc.).
3. Ensure the new recipe type is registered or handled by `RecipeEditor` functions if they are used in `addLayer()` or `updateLayer()`.

## Contracts & pitfalls
- The `memory` WeakMap relies on `this.state.terrain` remaining stable for the duration of the inspection; if the terrain object is replaced while inspecting, the state will be lost.
- `this.state.shapeTool` must be correctly set to `NO_SHAPE_TOOL` in `detach()` to prevent lingering gizmo controls.
- The `apply()` method relies on `LayersJob` successfully completing; failure results in `terrain.cancelStroke()`.
- `this.fileName` relies on the file path structure ending in `.relief` for correct stripping.

## Configuration
No configuration.
