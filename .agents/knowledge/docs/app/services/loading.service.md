# LoadingService (`app/services/loading.service.ts`)

This service manages the global loading state across the application using Angular signals, providing methods to show and hide the loading indicator with an optional status message.

## Look here to
- How do I trigger the global loading screen from another component?
- Where is the default loading message defined and retrieved?
- How can I programmatically set a custom message when calling `show()`?
- What are the state properties (`visible` and `message`) used for in the UI?

## Not here
- The translation mechanism itself: handled by the internationalization service ([i18n/i18n.md](/i18n/i18n.md)).
- The UI components that consume the loading state: these are consumers of the signals.

## How it works
### Showing the loading state
1. Call `show(displayMessage)`: Sets `this.message` to the provided message (or the default if none is given) and sets `this.visible` to `true`.
2. Call `hide()`: Sets `this.visible` to `false`, removing the loading indicator.

## Changing it
### Changing the default loading message
1. Modify the default message used in `show()`: Update the default argument in `show()` to use a different translation key or string.
2. Ensure the translation key is available: Verify the key used in `tr('status.loading_default')` is correctly defined in the i18n system ([i18n/i18n.md](/i18n/i18n.md)).

## Contracts & pitfalls
- The `visible` signal must be set to `false` when the loading operation is complete to restore user interaction.
- The `message` signal defaults to `tr('status.loading_default')` if no argument is passed to `show()`.

## Configuration
No configuration.
