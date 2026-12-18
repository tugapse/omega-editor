# BuildOptions (`app/components/home/project-dialogs/build-dialog/build-options.ts`)

This component manages the user interface for configuring build options within a project dialog, including filtering a list of available files.

## Look here to
- modify how the file list is filtered in `BuildOptions`
- change the component's dependency on the `BuildForm` input
- alter the component's change detection strategy
- update the localization keys used within the build options dialog

## Not here
- The structure or definition of the build form itself: handled by `BuildForm` ([./build-form.md]).
- The implementation details of color field handling: found in `ColorFieldDirective` ([editor/shared/directives/color-field.directive.md]).
- The global internationalization setup: managed by `i18n` ([i18n/i18n.md]).

## How it works
### Component Initialization
1. The `BuildOptions` component is instantiated, receiving a required `BuildForm` instance via the `form` input.
2. It initializes an internal signal, `filter`, which tracks the user's text input for filtering.
3. The `files` computed property automatically recalculates whenever `filter` changes, filtering the `files` array from the input `form` based on whether the file path includes the lowercase, trimmed filter text.

## Changing it
### Adjusting File Filtering Logic
1. Modify the logic inside the `files` computed property in `BuildOptions`.
2. If filtering needs to change from path inclusion to something else (e.g., matching against file name), update the `.filter()` callback.
3. Ensure the `form` input remains required, as it is the source of truth for the file list.

## Contracts & pitfalls
- The `form` input must always be provided and non-null/undefined when the component renders, as it is marked as `input.required`.
- The `files` computed property relies on the `path` property of the file objects within `this.form().files` being a string that can be reliably converted to lowercase.

## Configuration
No configuration.
