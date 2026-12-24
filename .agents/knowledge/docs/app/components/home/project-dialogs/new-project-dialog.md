# NewProjectDialog (`src/app/components/home/project-dialogs/new-project-dialog.ts`)

This component manages the user interface and logic for initiating the creation of a new project, capturing name, description, and template selection before calling the project creation service.

## Look here to
- How to trigger the project creation process from the dialog.
- Where to modify the initial template or dimension selection when the dialog opens.
- How to handle API errors during project submission within the dialog.
- Where to focus the name input field automatically upon dialog display.

## Not here
- The actual API model structure for a created project: defined in `../../../api/models/omega-api.models`.
- The logic for generating project names and validation rules: handled by `ProjectNames`.
- The implementation of the project creation service: found in `HomeService`.

## How it works
### Initializing the Dialog
1. The component constructor calls `this.home.loadTemplates()` to ensure template data is available before rendering.
2. `ngOnInit` checks the `initialTemplate` input; if present, it sets the `template` signal and uses `TemplateDimensions.suggested` to set the `dimension` signal based on the template's ID.
3. `ngAfterViewInit` uses `setTimeout` to focus the `nameInput` element after the view is ready.

### Submitting the Project
1. `submit()` is called, which first sets `touched` to true and checks if `nameError()` or `busy()` is true; if so, it exits early.
2. `busy` is set to true, and `apiError` is cleared.
3. `this.home.create()` is called with the current values of name, template, description, and dimension.
4. On success, `created.emit()` fires with the `ProjectResponse` and the current `openEditor` signal value.
5. On failure, `apiError` is set using `ErrorText.of()` and the translation scope.
6. `busy` is set back to false in the `finally` block.

### Closing the Dialog
1. `close()` checks if `busy()` is false; if true, it emits the `closed` event.

## Changing it
### Modifying the initial template logic
1. Update the logic inside `ngOnInit` to handle different initial state scenarios beyond just setting the template signal.
2. Ensure that if `initialTemplate` is provided, the corresponding template exists in the data loaded by `HomeService`.

### Changing the dimension selection behavior
1. Modify the `pickDimension` method to alter the fallback logic when a dimension is picked, potentially changing which template is selected if the current one is incompatible.
2. Update the `TemplateDimensions.suggested` logic if the relationship between dimension and template needs refinement.

## Contracts & pitfalls
- The component relies on `HomeService` having successfully loaded templates via `loadTemplates()` before any submission can occur.
- `submit()` will not proceed if `nameError()` returns true, meaning input validation must be robust before calling `submit()`.
- `close()` will fail to emit if `busy()` is true, preventing dismissal during an active API call.
- The component assumes `TemplateDimensions.suggested` can successfully find a dimension for a given template ID if `initialTemplate` is provided.

## Configuration
No configuration.
