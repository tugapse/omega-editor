# ColorInspector (`src/editor/inspectors/color-inspector/color-inspector.ts`)

This component renders a UI inspector for selecting and displaying a color, managing its state locally and emitting changes externally.

## Look here to
- change the high-contrast text color calculation logic for the color inspector
- modify how the initial color state is set when the component loads
- change the event emitted when the color selection is updated
- update the default label text for the color inspector
- adjust the local string representation (r, g, b, a) of the color

## Not here
- The implementation of the color picker UI: [app/components/color-picker/color-picker.md]
- The internationalization lookup mechanism: [i18n/i18n.md]
- The definition of the Color type: omega-game-engine

## How it works
### Initialization Flow
1. The component initializes, receiving `label` and `selectedColor` via `@Input()`.
2. `ngOnInit` calls `updateLocalStrings` using the initial `selectedColor` values to populate local string properties (`r`, `g`, `b`, `a`).

### Color Change Flow
1. When the `ColorPickerComponent` emits an event via `onColorChanged`, the component receives an object containing `rgba` values and a `hex` string.
2. `updateLocalStrings` is called with the new `rgba` values to update local display strings.
3. `this.selectedColor.set()` updates the internal `Color` object with the new `rgba` values.
4. `this.colorChange.emit(this.selectedColor)` notifies external listeners of the updated color.

## Changing it
### Changing the high-contrast text color calculation
1. Modify the logic within the `get textColor` getter.
2. Adjust the luminance threshold (currently 128) if different contrast behavior is required.
3. Ensure the return values (`'#111827'` or `'#f9fafb'`) match the desired color palette.

### Updating the color change emission
1. Modify the `onColorChanged` method.
2. Change the data passed to `this.colorChange.emit()` if the external consumer expects different data than `this.selectedColor`.
3. If the consumer needs the hex string, ensure it is included in the emitted event.

## Contracts & pitfalls
- The `Color` object passed via `@Input() selectedColor` must be mutable, as `onColorChanged` calls `this.selectedColor.set()`.
- The `onColorChanged` handler expects an event object containing `{ rgba: { r: number; g: number; b: number; a: number }; hex: string; }`.
- The `textColor` getter relies on the `Color` object having `r`, `g`, and `b` properties that can be multiplied by 255.
- The `updateLocalStrings` method formats color components to two decimal places (`.toFixed(2)`).

## Configuration
No configuration.
