# ToastService (`src/editor/shell/toast/toastr.service.ts`)

This file manages the state and display logic for transient toast notifications across the application, providing methods to trigger success, error, or informational messages.

## Look here to
- How do I trigger a success toast notification?
- What is the default display duration for an error toast?
- Where is the list of currently active toasts stored?
- How can I programmatically add a custom toast with specific timing?

## Not here
- The application entry point: see [main.md](/main.md).

## How it works
### Showing a new toast notification
1. `show` is called with a message, optional type, and optional duration.
2. A unique `id` is generated using `this.nextId++`.
3. The new toast object is added to the `toasts` signal using `this.toasts.update`.
4. A `setTimeout` is scheduled for the specified `duration`.
5. After the duration, the toast is removed from the `toasts` signal using `this.toasts.update` by filtering out the toast matching the generated `id`.

### Triggering specific toast types
1. `success(msg)` calls `show(msg, 'success')`.
2. `error(msg)` calls `show(msg, 'error', 6000)` (using a fixed 6000ms duration).
3. `info(msg)` calls `show(msg, 'info')`.

## Changing it
### Changing the default error toast duration
1. Modify the `error` method in `ToastService` to change the hardcoded `6000` value passed to `this.show`.

### Customizing toast display logic
1. Modify the `show` method in `ToastService` to alter how the toast is added to `this.toasts` or how the `setTimeout` cleanup is executed.

## Contracts & pitfalls
- The `toasts` signal must be read by the UI layer to render the notifications.
- The `show` method relies on `setTimeout` for cleanup; timing discrepancies can lead to toasts lingering if the application state is abruptly terminated.
- The `id` generation (`this.nextId++`) is sequential and relies on the service instance maintaining state correctly.

## Configuration
No configuration.
