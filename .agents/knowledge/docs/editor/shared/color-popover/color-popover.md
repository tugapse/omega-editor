# ColorPopover (`src/editor/shared/color-popover/color-popover.ts`)

This component manages the display and interaction of the color picker popover, handling both standard color selection and screen color picking via the EyeDropper API.

## Look here to
- How to trigger the popover to appear next to a specific field element.
- Where to modify the logic for handling color changes when the user interacts with the `ColorPickerComponent`.
- How to implement or change the screen color picking functionality using the EyeDropper.
- What to do when the popover is dismissed (the `settled` event).

## Not here
- The implementation details of the color picker itself: see [app/components/color-picker/color-picker.md].
- The translation keys used for aria-labels: see [i18n/i18n.md].
- The definition of the anchor element type: see ./popover-position.md.

## How it works
### Initialization Flow
1. `ngOnInit` calls `this.show(this.value())` to initialize the internal color state based on the required `value` input.

### Opening the Popover
1. The `open()` method is called to display the popover.
2. It calculates the necessary `left` and `top` coordinates using `PopoverPosition.beside` based on the `anchor` input and the host element's position.
3. It applies these coordinates directly to the host element's style.

### Color Selection Flow (Picker Interaction)
1. When the `ColorPickerComponent` emits a color via `onPicker(hex: string)`, the component checks if the picker is actively dragging (`isColorAreaDragging` or `isHueSliderDragging`).
2. If dragging, `this.hex` is updated, `this.moved` is set to true, and `this.picked.emit(hex)` is called.

### Color Selection Flow (Screen Picking)
1. `pickFromScreen()` attempts to instantiate and open the `EyeDropper`.
2. If successful, the resulting `sRGBHex` is used to call `this.choose()`.

### Finalizing Selection
1. `choose(hex: string)` updates the internal state (`this.show(hex)`), emits the final color via `this.picked.emit(hex)`, and emits `this.settled.emit()`.
2. `release()` is called when the document receives a `mouseup` event; if `this.moved` is true, it resets `this.moved` and emits `this.settled.emit()`.

## Changing it
### Changing the initial color state
1. Modify the logic inside `this.show(hex: string)` to change how the input `hex` string is parsed into RGB components for the `shown` signal.
2. Ensure the `HEX` regex correctly matches the desired input format.

### Modifying the drag detection for color updates
1. Change the condition within `protected onPicker(hex: string)` to alter when `this.picked.emit(hex)` is triggered (e.g., removing the check for `isColorAreaDragging`).

## Contracts & pitfalls
- The popover relies on the host element having `popover: 'manual'` and `role: 'dialog'` set in its host bindings.
- The `open()` method assumes `PopoverPosition.beside` can successfully calculate coordinates for the viewport.
- `protected setHex(e: Event)` assumes the input field value can be parsed by the `HEX` regex, otherwise it overwrites the field value with the current internal hex state.
- The screen picking relies on the global `window` object having an `EyeDropper` constructor available.

## Configuration
No configuration.
