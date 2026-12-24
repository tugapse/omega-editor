# ToastService (`editor/shell/toast/toast.service.ts`)

This file provides the `ToastService`, which manages the display and timing of short, temporary notification messages within the editor interface.

## Look here to
- How to display a standard toast message with a custom duration.
- Where to find the default duration for a toast notification.
- How to programmatically clear the currently displayed toast message.
- How to trigger a specific error toast notification.

## Not here
- The main application entry point: see [main.md](/main.md).

## How it works
### Showing a standard toast
1. `show(message, duration)` is called.
2. If a previous timer exists (`this.timer`), it is cleared using `clearTimeout`.
3. `this.message` signal is set to the provided `message`.
4. If `duration` is greater than 0, a timeout is set using `setTimeout` which calls `this.hide()` after the specified duration.

### Showing an error toast
1. `error(message)` is called.
2. This internally calls `show(message, 2 * TOAST_DURATION)`, displaying the message for twice the default duration.

### Hiding a toast
1. `hide()` is called.
2. Any pending timer (`this.timer`) is cleared using `clearTimeout`.
3. `this.message` signal is set to `null`.

## Changing it
### Adjusting the default toast display time
1. Modify the constant `TOAST_DURATION` at the top of the file.
2. If the change affects error toasts, the `error` method will automatically use the new duration via `2 * TOAST_DURATION`.

## Contracts & pitfalls
- The `message` signal controls the visible state; any component reading this signal will see the current toast content or `null`.
- Calling `show` with a new message automatically cancels any existing toast timer.
- `hide()` must be called if the toast needs to disappear before its natural duration expires.

## Configuration
No configuration.
