# TerrainReliefRecipeSection (`src/editor/terrain/inspector/components/relief-recipe-section/terrain-relief-recipe-section.ts`)

This component manages the user interface for editing, previewing, and managing a terrain relief recipe, including layer stacking and file operations.

## Look here to
- How do I trigger a preview redraw when the recipe changes?
- Where is the logic for opening an existing relief recipe file?
- How can I change the default name displayed when saving a new recipe?
- What controls the visibility of individual layers in the recipe stack?
- How is the preview canvas updated based on the current layer composition?

## Not here
- The definition of layer blending types: found in [editor/terrain/relief/layers/layer-types.md](/editor/terrain/relief/layers/layer-types.md).
- The logic for composing layers from a recipe: found in [editor/terrain/relief/layers/layer-composition.md](/editor/terrain/relief/layers/layer-composition.md).
- The rendering logic for generating the heightmap preview: found in [editor/terrain/relief/relief-preview-renderer.md](/editor/terrain/relief/relief-preview-renderer.md).
- The service responsible for showing confirmation dialogs: found in [app/services/confirmation.service.md](/app/services/confirmation.service.md).

## How it works
### Recipe Initialization and Preview Scheduling
1. `ngOnInit` calls `this.recipe.attach()` to link the recipe state.
2. A subscription is established on `this.recipe.changed$` which triggers `this.schedulePreview()` upon any recipe change.
3. `schedulePreview` uses `window.setTimeout` to debounce preview updates, ensuring `drawPreview` runs at most once every 150ms, utilizing `requestAnimationFrame`.
4. `drawPreview` checks for the existence of `this.previewEl` and `this.state.terrain?.grid`.
5. If layers exist, it creates a `LayerComposition` using the recipe's layers and arrays, then calls `ReliefPreviewRenderer.heights` to generate the height data, which is finally drawn to the canvas context.

### Opening or Creating a Recipe
1. `openFile` reads the selected file ID from the HTML element and calls `this.recipe.open(file)` after confirming the action via `discardOk()`.
2. `startNew` calls either `this.recipe.newRecipe()` or `this.recipe.useValley()` based on the `valley` flag, only after confirming the action via `discardOk()`.

## Changing it
### Modifying Layer Visibility
1. Update the implementation of `protected toggleVisible` to change the logic for updating the layer state in `this.recipe`.
2. Ensure the call to `this.recipe.updateLayer` correctly targets the desired layer index within the recipe state.

### Changing Preview Update Frequency
1. Modify the delay calculation within `protected schedulePreview` to alter the debounce time (currently 150ms).
2. Adjust the logic in `schedulePreview` if the frame tracking (`this.frame`, `this.drawnAt`) needs to be changed for different throttling behavior.

## Contracts & pitfalls
- `this.recipe.changed$` must emit reliably whenever any part of the recipe state that affects the visual output changes.
- The preview rendering relies on `this.state.terrain?.grid` being available and having a `count` property.
- `discardOk` relies on `this.recipe.dirty` being accurate to prevent data loss warnings.
- The preview drawing uses `performance.now()` and `requestAnimationFrame`, which are browser-specific timing mechanisms.

## Configuration
No configuration.
