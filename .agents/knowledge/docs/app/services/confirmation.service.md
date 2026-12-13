# ConfirmationService (`app/services/confirmation.service.ts`)

This file manages the lifecycle of displaying and responding to user confirmation dialogs across the application.

## Look here to
- How to trigger a confirmation dialog with custom text?
- Where is the current confirmation request stream exposed?
- How to signal the result (true/false) back to the service?
- How to customize the default confirmation and cancel button texts?

## Not here
- The translation keys used for default texts: defined in [i18n/i18n.md](/i18n/i18n.md).
- The definition of the `ConfirmationRequest` structure itself (though it is defined here).

## How it works
### Triggering a Confirmation
1. Call `ConfirmationService.confirm(request: ConfirmationRequest)` with the desired dialog content.
2. If a previous confirmation is active (`this.currentResultSubject` exists), it is completed immediately.
3. A new `Subject<boolean>` is initialized and stored as `this.currentResultSubject`.
4. The `confirmationRequestSubject` is advanced with the request details, using translations from `scoped('app.services.confirmation')` if `confirmText` or `cancelText` are not provided in the input.
5. The method returns `this.currentResultSubject.asObservable()`, allowing the caller to subscribe to the eventual result.

### Responding to a Confirmation
1. Call `ConfirmationService.respond(result: boolean)` when the user interacts with the dialog.
2. If `this.currentResultSubject` is active, the provided `result` is pushed to it.
3. The subject is then completed, and `this.currentResultSubject` is reset to `null`.

## Changing it
### Changing default button texts
1. Modify the logic inside `ConfirmationService.confirm` to override the use of `tr('button.confirm')` or `tr('button.cancel')` when constructing the payload sent to `confirmationRequestSubject.next()`.
2. Ensure that the `ConfirmationRequest` interface is updated if new text fields are required.

## Contracts & pitfalls
- The caller must ensure that `respond()` is called exactly once for every subscription made via `confirm()`, or the result will never be emitted.
- If `respond()` is called when `this.currentResultSubject` is null, the call is silently ignored.
- The service relies on the `scoped` function from `../../i18n/i18n` to resolve default text strings.

## Configuration
No configuration.
