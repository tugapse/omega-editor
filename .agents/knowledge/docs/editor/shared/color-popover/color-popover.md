# ColorPopover (`src/editor/shared/color-popover/color-popover.ts`)

This component manages the display and interaction of the color picker popover, handling both manual hex input and screen color picking via the EyeDropper API.

## Look here to
- How to position the popover relative to a specific field using `Anchor`?
- Where is the logic to handle color selection from the `ColorPickerComponent`?
- How to trigger the screen color picking feature using `pickFromScreen()`?
- What are the events (`picked`, `settled`) emitted when a color is chosen or the picker is released?
- How is the initial color value (`value`) used to set up the picker state?

## Not here
- The implementation details of the `ColorPickerComponent` itself ([app/components/color-picker/color-picker.md]).
- The translation keys used for the popover title (`tr('title.color')` uses [i18n/i18n.md]).
- The specific positioning logic for popovers ([./popover-position.ts]).

## How it works
### Initialization Flow
1. `ngOnInit` calls `show(this.value())` to initialize the internal color state based on the required input `value`.

### Opening the Popover
1. Calling `open()` sets the host element's position using `PopoverPosition.beside` based on the provided `anchor` and current viewport dimensions.
2. `host.showPopover()` is called to display the component.

### Color Selection Flow (Picker Interaction)
1. When the `ColorPickerComponent` emits a color during a drag event (`onPicker`), the internal `hex` signal is updated, `moved` is set to true, and `picked.emit(hex)` is called.
2. When the document detects a mouse up event (`release()`), if `moved` is true, `settled.emit()` is called, and `moved` is reset to false.

### Color Selection Flow (Manual Input)
1. When the host element receives an input event (`setHex`), it attempts to match the input value against the `HEX` regex.
2. If a match is found, `choose()` is called, which updates the state and emits both `picked` and `settled`.
3. If no match is found, the input field's value is overwritten with the current internal `hex()` value.

### Screen Picking Flow
1. Calling `pickFromScreen()` attempts to instantiate and open the `EyeDropper` API.
2. If successful, the returned hex string is passed to `choose()`, updating the state and emitting both `picked` and `settled`.

## Changing it
### Adjusting initial color state
1. Modify the logic within `ngOnInit` if the initial color should be derived from a different source than `this.value()`.
2. Ensure the `value` input remains required if the component relies on it for initialization.

### Changing how drag events affect selection
1. Modify the condition in `onPicker` to change when `this.moved` is set to true (currently: `!picker.isColorAreaDragging && !picker.isHueSliderDragging`).
2. If you change this, ensure `release()` logic still correctly triggers `settled.emit()` based on the new `moved` state.

## Contracts & pitfalls
- The component relies on the `Anchor` input to correctly calculate positioning via `PopoverPosition.beside`.
- `onPicker` only emits a color if the picker is actively dragging a color area or hue slider; otherwise, it ignores the input.
- The `EyeDropper` API availability is checked via `canPick`, and `pickFromScreen` handles potential failures by catching errors and returning `null`.
- The `settled` event is only emitted if `moved` is true when `release()` is called, meaning a selection action must have occurred for it to fire.

## Configuration
No configuration.
