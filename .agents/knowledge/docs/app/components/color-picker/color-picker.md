# ColorPickerComponent (`app/components/color-picker/color-picker.ts`)

This component provides a visual interface for selecting colors, managing the conversion between RGB, HSV, HSL, Hex, and CMYK color models based on user interaction.

## Look here to
- How to set the initial color state using the `color` input property.
- Where to find the event emitted when a color selection is finalized (`colorChange`).
- How to modify the component's appearance based on the `showAlpha` input.
- How to implement custom logic when the user interacts with the color area, hue slider, or alpha slider.
- Where to hook into the component's lifecycle to manage resizing behavior.

## Not here
- Logic for color conversion between models: These are implemented as private methods within this file.
- The definition of the color object structure: This is defined internally but used via the `@Input() color` setter.

## How it works
### Initialization Flow
1. The component initializes, calling `ngOnInit()` to execute `updateAllColors()` based on initial properties.
2. `ngAfterViewInit()` runs, setting up the `ResizeObserver` via `setupResizeObserver()` and calling initial pointer position updates (`updateColorPointerPosition`, `updateHuePointerPosition`, `updateAlphaPointerPosition`).
3. The `ResizeObserver` watches `colorArea` and `hueSlider`; on resize, it triggers pointer position updates within `zone.run()`.

### Color Selection Flow (Dragging)
1. User interaction begins by calling `onColorAreaMousedown`, `onHueSliderMousedown`, or `onAlphaSliderMousedown`, setting the respective dragging flag (`isColorAreaDragging`, etc.) to true.
2. The global `onMouseMove` listener fires, checking which dragging flag is active.
3. Based on the active flag, the corresponding update method (`updateColorFromColorArea`, `updateHueFromHueSlider`, or `updateAlphaFromAlphaSlider`) is called within `zone.run()`, which updates the component's HSV/Alpha state.
4. `updateAllColors()` is called, recalculating all color formats and emitting the `colorChange` event.
5. The interaction ends when `onMouseUp` is called, setting all dragging flags to false within `zone.run()`.

## Changing it
### Modifying Color Conversion Logic
1. Locate the private conversion methods: `hsvToRgb01`, `rgb01ToHsv`, `rgb01ToRgb255`, `rgb255ToHex`, `rgb255ToCmyk`, and `rgb01ToHsl`.
2. Adjust the mathematical formulas within these methods to change how color spaces map.
3. Ensure that any changes to the input/output ranges (e.g., changing 0-1 to 0-255) are reflected in the setter/getter logic that calls these methods.

### Changing Dragging Behavior
1. Modify the event handlers (`onColorAreaMousedown`, etc.) to change the initial state or prevent default behavior.
2. Adjust the logic inside `onMouseMove` to change which update function is called based on the active dragging state.
3. Update the corresponding update methods (`updateColorFromColorArea`, etc.) to use different coordinate calculations or state variables.

## Contracts & pitfalls
- The `color` setter assumes the input `{ r: number, g: number, b: number, a: number }` uses values normalized between 0 and 1.
- Pointer position updates rely on the DOM elements (`colorArea`, `hueSlider`, `alphaSlider`) having measurable dimensions; the `ResizeObserver` handles dimension changes, but initial setup relies on `ngAfterViewInit`.
- The `colorChange` output emits RGBA (0-1 range) and Hex string; consumers must handle this specific structure.
- The `updateAllColors` method is the central synchronization point; any change to HSV/Alpha must flow through it to ensure all derived formats (Hex, CMYK, HSL) are correct.

## Configuration
No configuration.
