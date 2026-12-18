# ModelPanel (`src/editor/props/creator/panels/model-panel/model-panel.ts`)

This component panel displays and manages the list of models associated with a specific property recipe, showing their loading status and properties.

## Look here to
- How do I update the list of models in the recipe when a user selects a new model file?
- Where is the logic to calculate the triangle count for each model row?
- How can I check which models are available to be added to the current recipe?
- What determines the 'ready', 'loading', or 'error' status shown for a model?
- Where is the maximum limit for the number of models enforced?

## Not here
- The definition of a `ModelRecipe` structure: see [editor/props/prop-types.md](/editor/props/prop-types.md).
- The logic for generating models from sources: see [editor/props/generators/model-generator.ts](/editor/props/generators/model-generator.md).
- The logic for calculating UV clamping based on model layout: see [editor/props/models/model-atlas.ts](/editor/props/models/model-atlas.ts).
- The definition of available model files: see [editor/props/prop-files.service.ts](/editor/props/prop-files.service.ts).

## How it works
### Initializing Model Rows
1. The `rows` computed property runs, taking the required `recipe` and the provided `sources`.
2. `ModelGenerator.models(recipe, this.sources())` is called to generate models based on the recipe and sources.
3. `ModelAtlas.layout(models)` is called to determine the layout.
4. It iterates over `recipe.models`, constructing a `ModelRow` for each reference (`ref`).
5. The status is determined by checking if a `source` exists, if an `error` exists, otherwise defaulting to 'loading'.
6. Triangle count is calculated by summing indices from `source.parts`.
7. `clamped` status is set by calling `ModelAtlas.clampsUvs(layout, models[i])` if a source is present.

### Adding a Model
1. The `add` method is triggered by an event on a `<select>` element.
2. The selected reference (`ref`) is retrieved.
3. If `ref` is present and the current model count is less than `MAX_VARIANTS`, the `changed` output is emitted with the new model appended to `recipe.models`.

### Removing a Model
1. The `remove` method is triggered by an index.
2. The `changed` output is emitted, providing a new `models` array that excludes the model at the given index.

### Setting Reduction Value
1. The `setReduction` method reads a finite number from the input element.
2. If valid, the `changed` output is emitted with the `reduction` property set to that value.

### Setting Double Sided Flag
1. The `setDoubleSided` method reads the checked state of the input element.
2. The `changed` output is emitted with the `doubleSided` property set to the boolean state.

## Changing it
### Modifying Model Addition Logic
1. Update the condition inside `protected add(e: Event): void` to change the criteria for adding a model (e.g., changing `MAX_VARIANTS`).
2. Ensure the `MAX_VARIANTS` constant in `@editor/props/bake/prop-bake.ts` is updated if the limit is changed.
3. Verify that the `changed` output correctly reflects the addition in the consuming component.

### Changing Model Status Calculation
1. Modify the logic within the `rows` computed property in `protected readonly rows = computed<ModelRow[]>(...)`.
2. Adjust the conditional checks (`source ? 'ready' : error ? 'error' : 'loading'`) to reflect new status definitions.
3. If the triangle calculation needs adjustment, modify the logic accessing `source.parts.reduce(...)`.

## Contracts & pitfalls
- The `recipe` input must be provided (`input.required<ModelRecipe>()`).
- The `rows` computed property relies on `ModelGenerator.models` and `ModelAtlas.layout` returning structures that allow safe indexing and property access (e.g., `models[i]`).
- The `add` method relies on `MAX_VARIANTS` from `@editor/props/bake/prop-bake.ts` to prevent overflow.
- The `rows` calculation assumes that the order of `recipe.models` corresponds directly to the order of models returned by `ModelGenerator.models`.

## Configuration
No configuration.
