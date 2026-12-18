# ConfirmationModalComponent (`app/components/confirmation-modal/confirmation-modal.component.ts`)

This component displays a user confirmation modal, listening to a stream from `ConfirmationService` to display pending requests and handling user confirmations or cancellations.

## Look here to
- How to trigger a confirmation request that this modal will display?
- Where do I modify the logic when the user clicks 'Confirm' or 'Cancel'?
- How is the subscription to the confirmation request stream managed during component lifecycle?
- What happens to the `request` property when the modal is closed?

## Not here
- The definition or implementation of the confirmation request stream: managed by `ConfirmationService` ([../../services/confirmation.service.md](/app/components/confirmation-modal/confirmation-modal.component.ts)).
- The structure of the confirmation data itself: defined by `ConfirmationRequest`.

## How it works
### Receiving a Confirmation Request
1. `ConfirmationModalComponent` initializes by calling `ngOnInit()`.
2. `ngOnInit()` subscribes to `this.confirmationService.confirmationRequest$` stream.
3. Upon receiving a `request` object from the stream, the component sets its internal `this.request` property to the received object.

### Handling User Response
1. If the user calls `confirm()`, the component calls `this.confirmationService.respond(true)` to notify the service of a positive response, followed by calling `this.close()`.
2. If the user calls `cancel()`, the component calls `this.confirmationService.respond(false)` to notify the service of a negative response, followed by calling `this.close()`.
3. `this.close()` sets `this.request` to `null`, clearing the modal state.

## Changing it
### Modifying response handling logic
1. Change the implementation of `confirm()` or `cancel()` to alter the response sent to the service.
2. Ensure that after calling `this.confirmationService.respond(boolean)`, `this.close()` is called to dismiss the modal.

## Contracts & pitfalls
- The component relies on `ConfirmationService` providing a stable `confirmationRequest$` observable stream.
- The `request` property must be set to `null` via `close()` after any response is sent to prevent stale display.
- The subscription must be correctly unsubscribed in `ngOnDestroy()` to prevent memory leaks.

## Configuration
No configuration.
