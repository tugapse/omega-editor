# NewProjectDialog (`src/app/components/home/project-dialogs/new-project-dialog.ts`)

This component manages the user interface and logic for initiating the creation of a new project, capturing name, description, and template selection.

## Look here to
- change the validation logic for the project name before submission
- modify how the dialog emits the created project data and editor state
- control when the dialog closes, especially when an API call is in progress
- set an initial template for the dialog when it is opened from another view
- change the default template selected when the dialog is first shown

## Not here
- The definition of `ProjectResponse` is located in [../../../api/models/omega-api.models.md](/api/models/omega-api.models.md).
- The logic for loading available templates is handled by `HomeService` ([../home.service.md](/app/components/home/home.service.md)).
- The internationalization strings are managed via the `scoped` function in [../../../../i18n/i18n.md](/i18n/i18n.md).

## How it works
### Initializing the Dialog
1. The `NewProjectDialog` constructor calls `this.home.loadTemplates()` to populate available templates via `HomeService`.
2. `ngOnInit` checks the `initialTemplate` input; if present, it sets the internal `template` signal.
3. `ngAfterViewInit` uses `setTimeout` to focus the name input element (`nameInput`) after the view is ready.

### Submitting a New Project
1. The `submit()` method is called, setting `touched` to true and checking `nameError()` and `busy()`.
2. If validation passes, `busy` is set to true and `apiError` is cleared.
3. `this.home.create()` is called with the current values of `name()`, `template()`, and `description()`.
4. On success, `created` emits the `ProjectResponse` and the current `openEditor` signal value.
5. On failure, `apiError` is set using `ErrorText.of()` and the translation scope.
6. In the `finally` block, `busy` is set back to false.

### Closing the Dialog
1. The `close()` method checks if `busy()` is false.
2. If not busy, it emits the `closed` event.

## Changing it
### Modifying Project Creation Dependencies
1. Update the `HomeService` ([../home.service.md](/app/components/home/home.service.md)) to handle new creation parameters.
2. Ensure the `ProjectResponse` model in [../../../api/models/omega-api.models.md](/api/models/omega-api.models.md) supports any new fields.
3. Update the `submit()` method in this component to pass the new data structures to `this.home.create()`.

### Changing Default Editor Behavior
1. Modify the `openEditor` signal's initial value or how it is set in `submit()`.
2. If the default behavior needs to change based on the template, the logic inside `submit()` must be adjusted.

## Contracts & pitfalls
- The `submit()` method will immediately return if `nameError()` is true or if `busy()` is true.
- The `close()` method will fail to emit if `busy()` is true, preventing premature closing during API operations.
- The component relies on `HomeService` to have successfully loaded templates before submission is meaningful.
- The `nameError` computed signal depends on `this.home.projects()` being up-to-date.

## Configuration
No configuration.
