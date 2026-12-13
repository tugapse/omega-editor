# DeleteProjectDialog (`src/app/components/home/project-dialogs/delete-project-dialog.ts`)

This component handles the user interaction flow for confirming and executing the deletion of a specific project.

## Look here to
- How do I trigger the deletion of a project from this dialog?
- Where is the logic to verify the user typed the correct project name to confirm deletion?
- How can I programmatically focus the confirmation input field after the dialog initializes?
- What happens when the user clicks outside the dialog or presses Escape?

## Not here
- The definition of a `ProjectResponse` model: found in [../../../api/models/omega-api.models].
- The implementation of the `HomeService` methods: found in [../home.service.md].
- The translation keys used in the UI: managed by [i18n/i18n.md].

## How it works
### Deletion Confirmation Flow
1. The component receives a `ProjectResponse` via the `project` input.
2. The user types into the input field, updating the `typed` signal.
3. The `matches()` method checks if `typed().trim()` equals `project().name.trim()`.
4. When the submit button is clicked, `confirm()` is called.
5. `confirm()` checks if `matches()` is true and `busy()` is false; otherwise, it exits.
6. `busy` is set to true.
7. `this.home.remove(this.project())` is called to execute the deletion via `HomeService`.
8. `busy` is set to false.
9. If `ok` is true from the service call, `deleted.emit()` is called.

### Dialog Closing Flow
1. The `close()` method is called when the backdrop is clicked, or the Escape key is pressed.
2. `close()` checks if `busy()` is false; otherwise, it does nothing.
3. If not busy, `closed.emit()` is called.

## Changing it
### Modifying the deletion confirmation logic
1. Adjust the comparison logic within the `matches()` method to change the required confirmation criteria.
2. If changing the required input, ensure the associated translation keys in the i18n system are updated.
3. Verify that the `confirm()` method correctly handles the state transitions (`busy` set to true/false) around the service call.

## Contracts & pitfalls
- The `project` input must always be provided (`input.required`).
- The deletion is only executed if `typed()` exactly matches `project().name` after trimming whitespace.
- The `busy` signal prevents multiple concurrent deletion attempts.
- The dialog emits `closed` only if it is not currently busy performing an operation.

## Configuration
No configuration.
