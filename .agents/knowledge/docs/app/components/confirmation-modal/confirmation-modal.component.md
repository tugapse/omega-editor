# ConfirmationModalComponent (app/components/confirmation-modal/confirmation-modal.component.ts)

This component manages the display and interaction logic for a confirmation modal, subscribing to a global confirmation request stream.

## Look here to
- How to trigger a confirmation modal display from another part of the application
- Where to handle the user's affirmative or negative response to a confirmation prompt
- How to ensure the subscription to `confirmationRequest$` is cleaned up when the component is destroyed

## Not here
- The definition of `ConfirmationRequest`: This structure is defined within `../../services/confirmation.service`.
- The implementation of the response mechanism: The actual handling of `respond(boolean)` is in `../../services/confirmation.service`.

## How it works
### Initialization and Subscription
1. The component initializes by calling `ngOnInit()`.
2. `ngOnInit()` subscribes to `this.confirmationService.confirmationRequest$` using `this.subscription`.
3. Upon receiving a `request` from the stream, the component updates its local `this.request` property.
### User Interaction Flow
1. When the user clicks confirm, `confirm()` is called, which calls `this.confirmationService.respond(true)` and then calls `this.close()`.
2. When the user clicks cancel, `cancel()` is called, which calls `this.confirmationService.respond(false)` and then calls `this.close()`.
3. `close()` resets `this.request` to `null`, effectively hiding the modal state.

## Changing it
### Modifying the response action
1. Change the boolean passed to `this.confirmationService.respond()` within `confirm()` or `cancel()` to alter the outcome reported to the caller.
2. Ensure that `this.close()` is called immediately after calling `respond()` to dismiss the modal after the response is sent.

## Contracts & pitfalls
- The component relies on `ConfirmationService` exposing a reactive stream (`confirmationRequest$`) to push requests into the component.
- The component must unsubscribe from `confirmationRequest$` in `ngOnDestroy()` to prevent memory leaks.
- The `close()` method must be called after calling `respond()` to ensure the UI reflects the response.

## Configuration
No configuration.
