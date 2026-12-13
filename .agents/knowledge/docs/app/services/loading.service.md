# LoadingService (`app/services/loading.service.ts`)

This service manages the global visibility and associated message of a loading indicator across the application.

## Look here to
- How to programmatically show the global loading indicator?
- Where is the default loading message configured?
- How do I hide the loading screen after an operation completes?
- How can I pass a custom message when calling `show`?

## Not here
- The translation mechanism itself: handled by [i18n/i18n.md](/i18n/i18n.md).
- The definition of the loading state signals: these are internal to this service.

## How it works
### Showing the loading state
1. Call `show(displayMessage)`: Sets the `visible` signal to `true` and updates the `message` signal to the provided `displayMessage` (or the default translation if none is provided).
2. Call `hide()`: Sets the `visible` signal to `false`.

## Changing it
### Changing the default loading message
1. Modify the translation key used in the default value: `tr('status.loading_default')` within `show()`.
2. Update the corresponding string in the translation source managed by [i18n/i18n.md](/i18n/i18n.md).

## Contracts & pitfalls
- The `visible` signal controls the application's blocking state; ensure `hide()` is called after any asynchronous operation initiated by `show()`.
- The `message` signal relies on the `scoped` function from `../../i18n/i18n` for localization.

## Configuration
No configuration.
