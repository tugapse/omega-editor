# FoliagePanel (`src/editor/props/creator/panels/tree-panel/foliage-panel/foliage-panel.ts`)

This component renders the user interface for configuring foliage properties, allowing adjustments via sliders, presets, and toggles based on the provided `Foliage` data.

## Look here to
- determine which foliage sliders are visible based on the `cards` input state
- see how the `texture` input is used to initialize the internal canvas sample
- implement a new preset by modifying `FOLIAGE_PRESETS` and updating the preset application logic
- understand how changes to foliage properties are emitted via the `changed` output
- find the defined numeric ranges and formatting options for foliage properties

## Not here
- The definition of `Foliage` structure: see [editor/props/prop-types.md](/editor/props/prop-types.md).
- The implementation of the `InpectorTogglePanel`: see [editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md](/editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md).
- The list of available foliage presets: see [editor/props/generators/tree/foliage-presets.md](/editor/props/generators/tree/foliage-presets.md).
- The implementation of the range filling directive: see [editor/shared/directives/range-fill.directive.md](/editor/shared/directives/range-fill.directive.md).

## How it works
### Initialization and Canvas Setup
1. The component initializes by setting up an `effect` that monitors the `texture` and `sample` element.
2. If both are present, the canvas dimensions are set to half the texture width and the full texture height.
3. The `putImageData` method is called on the canvas context using the provided `texture` data.

### Handling User Input
1. When a numeric input changes, `setNumber` parses the value and calls `patch` to update the internal state.
2. When a form or layout choice changes, `setChoice` updates the corresponding property via `patch`.
3. Toggling the `onClumps` checkbox calls `setOnClumps` to update the state.
4. Applying a preset triggers `applyPreset`, which reads the preset from `FOLIAGE_PRESETS` and calls `patch` with the preset's foliage data.
5. The `patch` method merges the provided changes into the current `foliage` input and emits the new state via `changed`.

## Changing it
### Adjusting Slider Visibility Logic
1. Modify the `SLIDERS` constant in this file to change default ranges or properties.
2. If the visibility logic needs to change (e.g., showing twig-only sliders when `cards` is false), modify the `protected readonly sliders` computed property.
3. Ensure any new slider key corresponds to a valid key in `Foliage` defined in [editor/props/prop-types.md](/editor/props/prop-types.md).

### Modifying Preset Application
1. Update the `FOLIAGE_PRESETS` object in [editor/props/generators/tree/foliage-presets.ts](/editor/props/generators/tree/foliage-presets.md) to define new foliage configurations.
2. If the preset selection UI needs to change, modify the template (`foliage-panel.html`).
3. The `applyPreset` method handles reading the preset based on the select element's value.

## Contracts & pitfalls
- The `foliage` input is required and must provide a valid `Foliage` object.
- The `texture` input must be an `ImageData` object if the canvas initialization effect is to run successfully.
- The `cards` input controls slider visibility: sliders with `twigOnly: true` are hidden unless `cards` is true.
- Changes are propagated via `changed.emit({ ...this.foliage(), ...change })`, meaning the emitted object is a merge of the current input and the change.

## Configuration
No configuration.
