# ColorPickerComponent (`src/app/components/color-picker/color-picker.ts`)

This component manages the visual representation and manipulation of color values across various color models (RGB, HSV, HSL, CMYK) via interactive sliders and a color area.

## Look here to
- How to change the initial color when the component loads or receives an input color.
- Where to hook into the mouse events to change the color interactively (color area, hue slider, alpha slider).
- How to update the component's output when the user modifies any color parameter.
- How to ensure pointer positions update correctly when the component container resizes.

## Not here
- Logic for external color state management or persistence (This component only emits changes via `colorChange`).
- Definitions for color conversion utilities (These are implemented internally within this file).

## How it works
### Initialization Flow
1. `ngOnInit`: Calls `updateAllColors()` to set initial color values based on defaults.
2. `ngAfterViewInit`: Calls `updateColorPointerPosition()`, `updateHuePointerPosition()`, and `updateAlphaPointerPosition()` to place initial pointers, and then calls `setupResizeObserver()` to monitor container dimensions.

### Color Area Interaction Flow
1. User clicks on the color area: `onColorAreaMousedown` sets `isColorAreaDragging = true` and calls `updateColorFromColorArea(event)`.
2. While dragging, `onMouseMove` detects `isColorAreaDragging` is true and calls `updateColorFromColorArea(event)` within `NgZone.run()`.
3. `updateColorFromColorArea` calculates saturation (X) and value (Y) from mouse coordinates relative to the area's bounds, updates `this.saturation` and `this.value`, and calls `updateAllColors()` and `updateColorPointerPosition()`.
4. User releases mouse: `onMouseUp` sets all dragging flags to false.

### Hue Slider Interaction Flow
1. User clicks on the hue slider: `onHueSliderMousedown` sets `isHueSliderDragging = true` and calls `updateHueFromHueSlider(event)`.
2. While dragging, `onMouseMove` detects `isHueSliderDragging` is true and calls `updateHueFromHueSlider(event)` within `NgZone.run()`.
3. `updateHueFromHueSlider` calculates hue based on mouse X position relative to the slider's width, updates `this.hue`, and calls `updateAllColors()` and `updateHuePointerPosition()`.

### Alpha Slider Interaction Flow
1. User clicks on the alpha slider: `onAlphaSliderMousedown` sets `isAlphaSliderDragging = true` and calls `updateAlphaFromAlphaSlider(event)`.
2. While dragging, `onMouseMove` detects `isAlphaSliderDragging` is true and calls `updateAlphaFromAlphaSlider(event)` within `NgZone.run()`.
3. `updateAlphaFromAlphaSlider` calculates alpha based on mouse Y position relative to the slider's height, updates `this.alpha`, and calls `updateAllColors()` and `updateAlphaPointerPosition()`.

### Color Update Flow
1. Any parameter change (via input or interaction) triggers `updateAllColors()`.
2. `updateAllColors` converts HSV/RGB to RGBA, then calculates RGB255, Hex, CMYK, and HSL.
3. Finally, it emits the resulting color via `this.colorChange.emit()`.

## Changing it
### Adjusting Input Color Handling
1. Modify the logic inside the setter for `@Input() color` to handle specific edge cases for `null` or `undefined` input if the current `if (!value) return;` is too permissive.
2. If you need to trigger a specific side effect upon receiving a new color, add logic after `this.updateAllColors()` within the setter.

### Modifying Pointer Update Logic
1. To change how pointer positions are calculated, modify the private methods `updateColorPointerPosition()`, `updateHuePointerPosition()`, or `updateAlphaPointerPosition()`.
2. Ensure that if you change the calculation, you also verify that the corresponding mouse handlers (`updateColorFromColorArea`, etc.) correctly feed the necessary state variables (`this.saturation`, `this.hue`, `this.alpha`).

## Contracts & pitfalls
- The component relies on the DOM elements referenced by `@ViewChild` (`colorArea`, `hueSlider`, `alphaSlider`) existing and having measurable dimensions when `ngAfterViewInit` runs.
- Mouse event handlers (`onColorAreaMousedown`, etc.) explicitly call `event.preventDefault()` to prevent browser default actions.
- The `NgZone` must be used when handling mouse events (`onMouseMove`, `onMouseUp`) to ensure Angular change detection runs correctly when dragging outside the component's direct event listeners.
- The `ResizeObserver` setup in `ngAfterViewInit` must be paired with disconnection in `ngOnDestroy` to prevent memory leaks.

## Configuration
No configuration.
