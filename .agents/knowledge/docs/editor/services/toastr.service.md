# ToastService (`editor/services/toastr.service.ts`)

This file provides a singleton service for managing and displaying transient notification messages (toasts) across the application.

## Look here to
- How to display a success, error, or info message using the service.
- Where the list of currently active toast messages is stored and accessed.
- How to customize the display duration for a specific toast notification.

## Not here
- The UI component responsible for rendering the `ToastMessage` array.
- Logic for persisting or retrieving toast history.

## How it works
### Showing a new toast
1. `show` is called with a message, type, and optional duration.
2. A unique `id` is generated and assigned to the new message.
3. The new message is appended to the `toasts` signal using `toasts.update`.
4. A `setTimeout` is scheduled for the specified `duration`.
5. After the duration elapses, the `toasts` signal is updated to filter out the toast matching the generated `id`.

### Using convenience methods
1. `success(msg)` calls `show(msg, 'success')`.
2. `error(msg)` calls `show(msg, 'error', 6000)`.
3. `info(msg)` calls `show(msg, 'info')`.

## Changing it
### Changing the default error toast duration
1. Modify the hardcoded duration value in the `error` method call within `error(msg)` to change the default timeout for error messages.

## Contracts & pitfalls
- The `toasts` signal is the single source of truth for active toasts; any component reading this must handle the array structure.
- The `error` method defaults to a 6000ms duration, which is longer than the default 4000ms used by `show`.
- The service relies on `setTimeout` for cleanup; timing issues could lead to toasts persisting if the cleanup logic fails.

## Configuration
No configuration.
