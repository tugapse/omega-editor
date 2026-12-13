# ToastService (`editor/services/toast.service.ts`)

This file manages the display and timing of short, transient notification messages (toasts) within the editor interface.

## Look here to
- How to change the default display time for a toast message
- How to programmatically clear the currently displayed toast message
- Where to call `show()` to display a new notification in the editor
- How to ensure only one toast is visible at a time

## Not here
- The UI component responsible for rendering the toast message itself
- The definition of the `signal` type used for the message state

## How it works
### Displaying a Toast
1. `show(message: string, duration = TOAST_DURATION)` is called.
2. If a previous timer exists (`this.timer`), it is cleared via `clearTimeout(this.timer)`.
3. The `message` signal is updated with the new `message`.
4. If `duration` is greater than 0, a new timer is set using `setTimeout` which calls `this.hide()` after the specified duration.

### Hiding a Toast
1. `hide()` is called.
2. If a timer exists (`this.timer`), it is cleared via `clearTimeout(this.timer)`.
3. The `message` signal is set to `null`.

## Changing it
### Changing the default toast display duration
1. Modify the constant `TOAST_DURATION` at the top of the file.
2. This change affects all calls to `show()` that omit the `duration` argument.

## Contracts & pitfalls
- `show()` will always clear any previously running toast timer before setting a new message.
- If `show()` is called with `duration = 0`, the toast message will remain visible until `hide()` is explicitly called.
- The `message` signal is the single source of truth for the current displayed message state.

## Configuration
No configuration.
