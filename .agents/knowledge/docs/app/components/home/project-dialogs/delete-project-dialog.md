# DeleteProjectDialog (`app/components/home/project-dialogs/delete-project-dialog.ts`)

This component manages the user interaction flow for deleting a project, requiring explicit confirmation by typing the project's name into an input field.

## Look here to
- How to change the confirmation requirement (e.g., change from typing the name to clicking a button).
- Where to modify the logic that calls the project removal service.
- How to adjust the initial focus behavior when the dialog opens.
- Where to update the visual state when the deletion process is running.

## Not here
- The definition of `ProjectResponse`: found in [../../../api/models/omega-api.models].
- The service responsible for performing the actual API deletion: `HomeService`.
- The internationalization strings used in the dialog: [i18n/i18n.md].

## How it works
### User initiates deletion confirmation
1. The user interacts with the dialog, triggering the `confirm()` method upon form submission.
2. `confirm()` first checks if `matches()` is true (typed input matches project name) and if `busy()` is false. If either fails, it returns early.
3. `busy()` is set to `true`.
4. `this.home.remove(this.project())` is called to attempt deletion via `HomeService`.
5. `busy()` is set to `false` upon completion.
6. If the result from `this.home.remove()` is truthy (`ok`), the `deleted` output event is emitted.

### Dialog closure
1. The user calls `close()` via clicking the close button, pressing Escape, or clicking the backdrop.
2. `close()` checks if `busy()` is false. If it is not busy, the `closed` output event is emitted.

## Changing it
### Changing the deletion confirmation logic
1. Modify the `matches()` method to implement a different validation rule (e.g., checking only the first letter).
2. If the validation changes, ensure the template binding for the submit button's `[disabled]` attribute reflects the new logic.
3. If the validation relies on a new input property, update the `input.required<ProjectResponse>()` definition if necessary.

### Changing the API call mechanism
1. Modify the `confirm()` method to call a different method on `this.home` instead of `this.home.remove(this.project())`.
2. Ensure the return value of the new service call is handled correctly to determine if `this.deleted.emit()` should fire.

## Contracts & pitfalls
- The `matches()` method relies on case-insensitive trimming (`.trim()`) matching exactly.
- The `confirm()` method will not proceed if `this.busy()` is true, preventing concurrent deletion attempts.
- The dialog relies on `ngAfterViewInit` to successfully focus the input field via `setTimeout`, which is a timing dependency.
- The `deleted` output is only emitted if `this.home.remove()` returns a truthy value.

## Configuration
No configuration.
