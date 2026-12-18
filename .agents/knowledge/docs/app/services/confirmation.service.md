# ConfirmationService (`src/app/services/confirmation.service.ts`)

This file manages the lifecycle of displaying and responding to user confirmation dialogs across the application using RxJS Subjects for communication.

## Look here to
- How do I trigger a confirmation dialog with custom text?
- Where do I subscribe to the latest confirmation request details?
- How do I signal a response (confirm/cancel) to the active dialog?
- What is the structure required for a `ConfirmationRequest`?

## Not here
- The translation keys used for default button text are defined in the internationalization module ([i18n/i18n.md](/i18n/i18n.md)).
- The service is provided application-wide via the root injector.

## How it works
### Initiating a Confirmation Request
1. `confirm(request: ConfirmationRequest)` is called, which first checks if a `currentResultSubject` exists and completes it if it does.
2. A new `currentResultSubject` is initialized.
3. `confirmationRequestSubject.next()` is called, broadcasting the request details, where `confirmText` and `cancelText` default to translations from `tr('button.confirm')` or `tr('button.cancel')` if not provided in the input `request`.
4. The method returns `this.currentResultSubject.asObservable()`, allowing the caller to subscribe and await the result.

### Responding to a Confirmation Request
1. `respond(result: boolean)` is called with the user's choice.
2. It checks if `currentResultSubject` is active.
3. If active, `currentResultSubject.next(result)` emits the final boolean result.
4. `currentResultSubject.complete()` is called, and `currentResultSubject` is reset to `null`.

## Changing it
### Modifying default button text behavior
1. Update the logic within `confirm(request: ConfirmationRequest)` to change how `confirmText` or `cancelText` are derived if the input `request` fields are omitted.
2. If the default translation logic needs to change, modify the usage of `tr()` within `confirm`.

## Contracts & pitfalls
- The `respond(result: boolean)` method *must* be called exactly once after `confirm()` is called and the dialog is displayed, or the result stream will remain open indefinitely.
- The `currentResultSubject` is reset to `null` only after `respond()` is called, meaning subsequent calls to `confirm()` will correctly start a new lifecycle.
- The `confirmationRequest$` stream emits all requests, but the returned `Observable<boolean>` from `confirm()` is tied only to the *current* active request.

## Configuration
No configuration.
