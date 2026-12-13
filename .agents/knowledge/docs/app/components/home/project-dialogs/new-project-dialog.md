# NewProjectDialog (`src/app/components/home/project-dialogs/new-project-dialog.ts`)

This component manages the user interface and logic for creating a new project, handling input validation, template selection, and communication of the resulting project data.

## Look here to
- How to trigger the creation of a new project from this dialog component
- Where to set the initial template when opening the dialog
- How to handle the API error message during project creation
- What controls the 'busy' state during the submission process
- Where to find the logic for validating the project name input

## Not here
- The definition of `ProjectResponse`: found in [../../../api/models/omega-api.models.ts](/api/models/omega-api.models.md).
- The implementation of template loading: handled by `HomeService` ([../home.service.md](/app/components/home/home.service.md)).
- The internationalization string definitions: managed by the `scoped` function from [../../../../i18n/i18n.ts](/i18n/i18n.md).

## How it works
### Initializing the Dialog
1. The component constructor calls `this.home.loadTemplates()` to populate available templates.
2. `ngOnInit` checks the `initialTemplate` input; if present, it sets the internal `template` signal.
3. `ngAfterViewInit` uses `setTimeout` to focus the `nameInput` element.

### Submitting a New Project
1. `submit()` is called, setting `touched` to true.
2. It checks if `nameError()` is true or if `busy()` is true; if so, it returns early.
3. `busy` is set to true, and `apiError` is cleared.
4. It calls `this.home.create(this.name(), this.template(), this.description())` to create the project, awaiting the result.
5. On success, it emits the `created` event with the `project` and the current `openEditor` state.
6. On failure, it catches the error and sets `apiError` using `errorMessage` and the localized error message.
7. Finally, `busy` is set back to false in the `finally` block.

### Closing the Dialog
1. `close()` is called, which emits the `closed` event only if `busy()` is false.

## Changing it
### Modifying Project Creation Logic
1. Update the `submit()` method to change the arguments passed to `this.home.create()`.
2. If the API contract changes, update the expected structure of `ProjectResponse` in [../../../api/models/omega-api.models.ts](/api/models/omega-api.models.md).
3. If the success/failure handling needs to change, modify the `try...catch...finally` block in `submit()`.

### Changing Initial Template Behavior
1. Modify `ngOnInit` to change how `this.initialTemplate()` is processed or if it is used to set `this.template`.
2. Ensure that any calling component respects the `initialTemplate` input contract.

## Contracts & pitfalls
- The component relies on `HomeService` ([../home.service.md](/app/components/home/home.service.md)) to handle all backend interactions (`loadTemplates`, `create`).
- The `nameError` computed signal depends on `this.home.projects()`, meaning any change to the project list returned by `HomeService` will affect validation here.
- The `closed()` output will not fire if `busy()` is true, preventing premature closing during API calls.
- The `nameInput` element must exist in the associated HTML template for `ngAfterViewInit` to focus it correctly.

## Configuration
No configuration.
