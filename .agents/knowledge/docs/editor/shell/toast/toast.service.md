# ToastService (`src/editor/shell/toast/toast.service.ts`)

This file provides the `ToastService`, which manages the display and automatic dismissal of temporary notification messages within the editor interface.

## Look here to
- How to change the default display time for toast messages
- How to programmatically show a new toast message
- How to force the immediate dismissal of the currently visible toast
- Where to find the constant defining the default toast duration

## Not here
- The main application bootstrap logic: see [main.md](/main.md).

## How it works
### Showing a toast message
1. `show(message, duration)` is called.
2. If a previous timer exists (`this.timer`), it is cleared using `clearTimeout`.
3. `this.message` signal is set to the provided `message`.
4. If `duration` is greater than 0, a new timer is set using `setTimeout` which calls `this.hide()` after the specified duration.

### Hiding a toast message
1. `hide()` is called.
2. If a timer exists (`this.timer`), it is cleared using `clearTimeout`.
3. `this.message` signal is set to `null`.

## Changing it
### Adjusting default toast duration
1. Modify the exported constant `TOAST_DURATION` in `src/editor/shell/toast/toast.service.ts`.
2. This change will affect the default duration used by `show()` when no duration is specified.

## Contracts & pitfalls
- `show()` will always clear any previously running toast timer before setting a new message.
- If `duration` passed to `show()` is 0, the toast will remain visible until `hide()` is explicitly called.
- The `message` signal holds the current state and is the observable source for UI components.

## Configuration
No configuration.
