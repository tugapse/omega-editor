# ColorPickerComponent (`src/app/components/color-picker/color-picker.ts`)

This component provides a visual interface for selecting colors, managing conversions between RGB, HSV, HSL, Hex, and CMYK color models based on user interaction with color areas and sliders.

## Look here to
- How to change the initial color state passed to the component via the `color` input.
- Where to modify the logic for calculating color values from mouse position in the color area.
- How to hook into the color selection event using the `colorChange` output.
- Where to adjust the visual representation of the color pointers on resize.
- How to change the default initial color values (hue, saturation, value, alpha).

## Not here
- The definition of the color object structure (`{ r: number, g: number, b: number, a: number }`) used in the `color` input.
- The implementation details of the color conversion math functions (e.g., `hsvToRgb01`).

## How it works
### Initializing and Resizing
1. The component initializes by calling `ngOnInit` which executes `updateAllColors()` to set initial color representations.
2. Upon view initialization (`ngAfterViewInit`), `updateColorPointerPosition()`, `updateHuePointerPosition()`, and `updateAlphaPointerPosition()` are called to set initial pointer locations.
3. `setupResizeObserver()` is called to monitor `colorArea` and `hueSlider` dimensions; any resize triggers a re-update of all pointer positions within `zone.run()`.
4. On destruction (`ngOnDestroy`), the `ResizeObserver` is disconnected.

### Color Selection Flow (Color Area Drag)
1. User interaction starts when `onColorAreaMousedown` is called, setting `isColorAreaDragging = true`.
2. `onMouseMove` detects the drag state and calls `updateColorFromColorArea(event)` within `zone.run()`.
3. `updateColorFromColorArea` calculates `saturation` (based on X position relative to color area width) and `value` (based on Y position relative to color area height).
4. `updateAllColors()` is called, which converts HSV to RGBA, then derives Hex, CMYK, and HSL, and emits `colorChange`.
5. The pointer positions are updated via `updateColorPointerPosition()`.

### Hue Slider Interaction Flow
1. Interaction starts when `onHueSliderMousedown` is called, setting `isHueSliderDragging = true`.
2. `onMouseMove` detects the drag state and calls `updateHueFromHueSlider(event)` within `zone.run()`.
3. `updateHueFromHueSlider` calculates `hue` based on X position relative to hue slider width.
4. `updateAllColors()` is called, updating all derived color formats, and emits `colorChange`.
5. The pointer position is updated via `updateHuePointerPosition()`.

### Alpha Slider Interaction Flow
1. Interaction starts when `onAlphaSliderMousedown` is called, setting `isAlphaSliderDragging = true`.
2. `onMouseMove` detects the drag state and calls `updateAlphaFromAlphaSlider(event)` within `zone.run()`.
3. `updateAlphaFromAlphaSlider` calculates `alpha` based on Y position relative to alpha slider height.
4. `updateAllColors()` is called, updating all derived color formats, and emits `colorChange`.
5. The pointer position is updated via `updateAlphaPointerPosition()`.

## Changing it
### Adjusting the initial color state
1. Modify the input object passed to the `color` property binding in the parent component.
2. Ensure the input object adheres to the structure `{ r: number, g: number, b: number, a: number }` where values are in the 0-1 range.

### Changing how color is derived from the color area
1. Modify the logic inside `updateColorFromColorArea(event)` to change how `saturation` or `value` are calculated from `event.clientX/Y` relative to `colorArea.nativeElement` dimensions.
2. If changing the coordinate system, ensure `updateColorPointerPosition()` is also updated to reflect the new mapping.

### Altering the color conversion pipeline
1. Modify any private conversion method (e.g., `hsvToRgb01`, `rgb255ToHex`) to change the mathematical transformation between color spaces.
2. Remember that changing a conversion function requires verifying that the input/output ranges (e.g., 0-1 vs 0-255) are correctly maintained across all dependent calls within `updateAllColors()`.

## Contracts & pitfalls
- The `color` input expects an object with `r, g, b, a` values strictly in the 0-1 range; passing other ranges may lead to incorrect color output.
- The component relies on `NgZone` to ensure that all state updates triggered by global `document:mousemove` and `document:mouseup` events are processed within Angular's change detection cycle.
- Pointer positioning relies on the DOM elements (`colorArea`, `hueSlider`, `alphaSlider`) having measurable dimensions; if these elements are zero-sized, pointer updates will fail gracefully but visually incorrectly.
- The `colorChange` output emits RGBA (0-1) and Hex string; consumers must handle this specific structure.

## Configuration
No configuration.
