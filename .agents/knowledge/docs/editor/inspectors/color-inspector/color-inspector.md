# ColorInspector (`src/editor/inspectors/color-inspector/color-inspector.ts`)

This component displays and allows modification of a selected color, integrating a color picker and calculating high-contrast text based on the selected color's luminance.

## Look here to
- How to change the high-contrast text color logic when the background color changes.
- Where to update the component's display label using localization.
- How to handle the color change event emitted from the ColorPickerComponent.
- What to do when the `selectedColor` input is initially missing.

## Not here
- The definition of the `Color` object structure: defined in `omega-game-engine`.
- The implementation details of the color picker widget: see [app/components/color-picker/color-picker.md](/app/components/color-picker/color-picker.md).
- The localization mechanism: see [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Initialization Flow
1. The component initializes via `ngOnInit`.
2. `ngOnInit` calls `updateLocalStrings` using the initial `selectedColor`'s RGBA values to set local string properties (`r`, `g`, `b`, `a`).

### Color Change Flow
1. The component receives an event via `onColorChanged` from the color picker.
2. `onColorChanged` first calls `updateLocalStrings` with the new RGBA values.
3. It then updates the internal `selectedColor` object using the new RGBA values.
4. Finally, it emits the updated color via the `colorChange` output event.

### Text Color Calculation Flow
1. Accessing the `textColor` getter triggers the calculation.
2. It checks if `this.selectedColor` exists; if not, it defaults to '#ffffff'.
3. It calculates the perceived brightness (`yiq`) using the YIQ formula based on R, G, and B components.
4. If `yiq` is 128 or greater, it returns '#111827' (dark text); otherwise, it returns '#f9fafb' (light text).

## Changing it
### Adjusting High Contrast Threshold
1. Modify the constant `128` within the `textColor` getter to change the luminance threshold for determining text color.
2. Ensure the resulting hex codes ('#111827' or '#f9fafb') match the desired contrast colors.

### Changing Initial Label Text
1. Modify the string passed to `tr('label.color_inspector')` or update the key in the localization source referenced by `[i18n/i18n.md](/i18n/i18n.md)`.

## Contracts & pitfalls
- The `selectedColor` input must conform to the `Color` structure provided by `omega-game-engine`.
- The `onColorChanged` handler expects an event object containing `rgba` (with numeric r, g, b, a) and `hex` (string).
- The `textColor` getter assumes that if `selectedColor` is present, its R, G, B components are valid numbers for the YIQ calculation.
- The `updateLocalStrings` method formats components to two decimal places, which is a hardcoded presentation detail.

## Configuration
No configuration.
