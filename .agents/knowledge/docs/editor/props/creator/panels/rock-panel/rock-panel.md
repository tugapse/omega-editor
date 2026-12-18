# RockPanel (`src/editor/props/creator/panels/rock-panel/rock-panel.ts`)

This component renders the user interface for configuring the shape and colors of a rock property based on a provided `RockRecipe`.

## Look here to
- How to modify the input types for rock parameters like 'detail', 'lumps', or 'moss'.
- Where to change the logic for how the 'flatBottom' value is calculated from the slider input.
- How to update the visual representation or behavior when the `recipe` input changes.
- Which directives are used to handle color and range inputs within this panel.

## Not here
- The definition of the `RockRecipe` structure itself: see [editor/props/prop-types.md](/editor/props/prop-types.md).
- The implementation details of the toggle panel: see [editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md](/editor/inspectors/inpector-toggle-panel/inpector-toggle-panel.md).
- The implementation of color or range handling: see [editor/shared/directives/color-field.directive.md](/editor/shared/directives/color-field.directive.md) or [editor/shared/directives/range-fill.directive.md](/editor/shared/directives/range-fill.directive.md).

## How it works
### Rendering the Panel
1. The `RockPanel` component receives a required `recipe` input (`readonly recipe = input.required<RockRecipe>()`).
2. It renders its template (`./rock-panel.html`), utilizing directives like `ColorFieldDirective` and `RangeFillDirective` for input handling.
3. User interactions trigger methods (`setNumber`, `setFlat`, `setColor`, `setFaceted`).
4. These methods emit changes via the `changed` output (`readonly changed = output<Partial<RockRecipe>>()`), passing back partial updates to the parent component.

### Handling Number Inputs
1. When a number input is changed (e.g., for 'detail'), `setNumber` is called.
2. The input value is parsed to a finite number `v`.
3. If valid, `this.changed.emit({ [key]: v })` emits the update using the corresponding `RockNumber` key.

### Handling Flatness Input
1. When the flatness slider is changed, `setFlat` is called.
2. The input value `v` is parsed.
3. If valid, `this.changed.emit({ flatBottom: 1 - v })` emits the update, noting that the recipe stores the inverse of the slider value.

## Changing it
### Modifying Rock Number Input Keys
1. Update the `RockNumber` type definition if new rock parameters are needed.
2. Update the corresponding HTML input element in `./rock-panel.html` to use the new key.
3. Ensure the logic in `setNumber` correctly handles the new key if necessary, though the current implementation uses dynamic property assignment.

### Changing Flatness Calculation
1. Modify the `setFlat` method to change how the output value is calculated (e.g., changing `1 - v` to something else).
2. Verify that the parent component consuming the `changed` output correctly interprets the new `flatBottom` value.

## Contracts & pitfalls
- The component relies on the `recipe` input being provided; failure to provide it will result in runtime errors.
- The `setFlat` method explicitly stores `1 - v` in the recipe, meaning the UI slider value is the inverse of the stored recipe value.
- All number inputs must result in a finite number to emit a change; non-finite inputs are ignored.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning external state changes must trigger explicit change detection if the input reference does not change.

## Configuration
No configuration.
