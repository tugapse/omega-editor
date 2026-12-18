# TerrainReliefLayerEditor (`src/editor/terrain/inspector/components/relief-layer-editor/terrain-relief-layer-editor.ts`)

This component manages the inspector view for a single selected layer within a terrain relief recipe, allowing modification of its name, blend mode, strength, relief parameters, and associated shapes.

## Look here to
- How to change the blend modes available for a terrain layer?
- Where to modify the logic for applying a predefined relief preset to a layer?
- How to programmatically add or remove shapes associated with the currently selected layer?
- What are the constraints on the strength value when updating a layer?
- How is the layer's relief data updated when a specific field value changes?

## Not here
- The definition of the core relief parameters (e.g., `ReliefField`): see [editor/terrain/relief/relief-options.ts](/editor/terrain/relief/relief-options.md).
- The structure of layer shapes and kinds: see [editor/terrain/relief/layers/layer-types.ts](/editor/terrain/relief/layers/layer-types.md).
- The state management for the entire recipe: see [../../relief-recipe/relief-recipe.state.ts](/../../relief-recipe/relief-recipe.state.ts).

## How it works
### Initialization and Data Access
1. The component initializes by receiving the `ReliefRecipeState` via the constructor, which provides access to the `recipe` state.
2. The `layer` getter retrieves the currently selected layer from `this.recipe.selectedLayer!`.
3. The `preset` getter determines the matching preset string based on the layer's relief data using `ReliefOptions.matchingPreset`.

### Updating Layer Properties
1. To set the layer name, `setName` reads the input value and calls `this.recipe.updateLayer({ name })` if the name is not empty.
2. To set the blend mode, `setBlend` reads the selected value and calls `this.recipe.updateLayer({ blend: ... })`.
3. To set the strength, `setStrength` parses the input, validates it as a finite number, and calls `this.recipe.updateLayer({ strength: v / 100 })`.
4. To set a specific relief field value, `setRelief` parses the input, validates it, and updates the layer's relief by merging the new value into a copy of the existing relief, rounding if `f.step >= 1`.
5. To set the seed, `setSeed` rounds the input and calls `this.recipe.updateLayer({ relief: { ...this.layer.relief, seed: v } })`.
6. To apply a preset, `applyPreset` calls `ReliefOptions.withPreset` to generate new relief data and updates the layer via `this.recipe.updateLayer({ relief: ... })`.

### Managing Shapes
1. To add a shape, `addShape` reads the selected `ShapeKind` from the event target, clears the selection, and calls `this.recipe.addShape(kind)`.
2. To remove a shape, `removeShape` stops event propagation and calls `this.recipe.removeShape(k)`.

## Changing it
### Modifying how strength is calculated
1. Locate `setStrength` in `terrain-relief-layer-editor.ts`.
2. Change the division factor (currently `/ 100`) to reflect the desired scaling.
3. Ensure any consuming components are aware of the new scaling factor.

### Changing the default blend modes
1. Modify the `blends` array initialization in `terrain-relief-layer-editor.ts` to include or exclude `LayerBlend` values.
2. Update the corresponding HTML template (`terrain-relief-layer-editor.html`) to reflect the new options.

### Altering relief field update logic
1. Edit `setRelief` in `terrain-relief-layer-editor.ts`.
2. Adjust the conditional logic (`f.step >= 1 ? Math.round(v) : v`) to change how rounding is applied based on the field step.

## Contracts & pitfalls
- The component relies on `this.recipe.selectedLayer!` being present; if it is null or undefined, accessing `layer` will throw an error.
- `setStrength` assumes the input value can be converted to a finite number; invalid inputs are ignored.
- `setRelief` assumes that if `f.step >= 1`, rounding to the nearest integer is desired for the relief value.
- Shape addition relies on the `ShapeKind` being correctly populated in the HTML select element.

## Configuration
No configuration.
