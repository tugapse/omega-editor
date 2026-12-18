# ColorFieldDirective (`src/editor/shared/directives/color-field.directive.ts`)

This directive attaches to `<input type=color>` elements, overriding default browser behavior to manage and display a custom color picker popover.

## Look here to
- How to trigger the custom color picker when clicking an input element
- Where to find the logic for closing the color picker when clicking outside
- How to ensure the color input value updates correctly after selection
- What events are dispatched when the color is selected or the picker is closed

## Not here
- The definition or implementation of the `ColorPopover` component ([../color-popover/color-popover.md]).
- The overall application context or configuration settings ([environment.md]).

## How it works
### Toggling the Color Picker
1. User clicks the input element, triggering `toggle($event)`.
2. If `this.popover` exists, `close()` is called; otherwise, `open()` is called.

### Opening the Color Picker
1. `open()` creates a new `ColorPopover` instance using `createComponent`.
2. The input's current value and bounding rectangle are passed to the popover via `setInput`.
3. Subscriptions are set up:
    - `popover.instance.picked`: When a hex value is picked, `this.input.value` is set to the hex, and an 'input' event is sent.
    - `popover.instance.settled`: When settled, a 'change' event is sent.
4. The popover is appended to `document.body`, attached to the view using `this.app.attachView`, and its change detection is triggered.
5. Event listeners for `pointerdown`, `scroll`, and `keydown` are added to `document`, and `window` resize listener is added.

### Closing the Color Picker
1. `close()` removes all document and window event listeners.
2. The `this.popover` reference is cleared, and the popover instance is destroyed via `popover?.destroy()`.
3. The `onOutside` handler checks if the click target is outside the popover and not the input element or its label before calling `close()`.
4. The `onKey` handler specifically closes the picker if the 'Escape' key is pressed.

## Changing it
### Modifying the closing mechanism
1. Update the logic within `onOutside` to change the condition under which `this.close()` is called.
2. Ensure that any new event types being monitored (e.g., `mousedown` instead of `pointerdown`) are added to `open()` and removed in `close()`.

## Contracts & pitfalls
- The directive relies on `ColorPopover` correctly emitting `picked` (for immediate updates) and `settled` (for final change events).
- The `onOutside` logic assumes that a press on the input element itself should *not* trigger a close event, which is handled by `ownsPress`.
- Event listeners for `pointerdown`, `scroll`, and `keydown` are added globally to `document`, requiring careful cleanup in `ngOnDestroy` and `close()`.
- The directive relies on `this.app.attachView(popover.hostView)` to correctly integrate the popover into the Angular view hierarchy.

## Configuration
No configuration.
