# BuildDialog (`src/app/components/home/project-dialogs/build-dialog/build-dialog.ts`)

This component manages the entire workflow for exporting a project as a playable game, handling configuration loading, execution of the build process, and result downloading.

## Look here to
- How to initiate a project build from the dialog component.
- Where to modify the logic for loading initial build settings based on project files.
- How to handle build cancellation or errors during the `build()` execution.
- Where to change the naming convention for the resulting ZIP file.
- How to persist the selected build options (version, startScene) back to the project settings.

## Not here
- The definition of the build options structure: see `BuildOptions`.
- The actual game building logic: handled by `GameBuildService` ([game-build/game-build.service.md]).
- The structure of the project data: see `ProjectResponse` in `omega-api.models`.
- The mechanism for saving settings to the project: see `HomeService` ([../../home.service.md]).

## How it works
### Initialization Flow
1. `ngOnInit` calls `load()`.
2. `load()` attempts to fetch project files using `builder.listFiles(project.id)`.
3. `load()` fetches build settings using `builder.loadSettings(project.id, files)`.
4. `load()` retrieves the viewport clear color from `editorSettings.settings.viewportClearColor`.
5. `load()` initializes the `form` signal with a new `BuildForm` instance.
6. If loading fails, `error` is set using `ErrorText.of` and the translation key `tr('error.files_not_loaded')`.

### Building Flow
1. `build()` is called, first checking if `form` is valid and `progress` is null.
2. `error` and `result` are cleared, and `progress` is set to the starting state.
3. An `AbortController` is created and stored in `this.abort`.
4. `builder.build()` is called, passing the form options, the abort signal, and a progress callback that updates `this.progress` if not aborted.
5. If successful, `result` is set, `download()` is called, and `remember(form)` is awaited.
6. If `BuildCancelled` is caught, the function returns immediately.
7. If any other error occurs, `error` is set based on whether it's a `BuildError`.
8. In `finally`, `progress` is set to `null` if the current abort controller matches the one used for the build.

### Downloading Flow
1. `download()` checks if `result` is present.
2. If present, `downloads.save(result.zip, fileName())` is called to save the file using the computed filename.

### Remembering Settings Flow
1. `remember(form)` extracts `version` and `startScene` from the form options.
2. It attempts to save the form settings using `builder.saveSettings(project.id, form.settings())`.
3. It checks if the saved project settings differ from the form options; if so, it calls `home.update(project, { settings: { version, startScene } })`.

## Changing it
### Changing the ZIP File Naming Convention
1. Modify the `fileName` computed property in `BuildDialog` to use a different template string or data source.

### Changing Initial Load Behavior
1. Modify the `load()` method to change which settings are fetched or how the initial `BuildForm` is constructed, potentially altering the dependency on `editorSettings.settings.viewportClearColor`.

### Modifying Build Execution Logic
1. Change the `build()` method to alter the initial state set for `progress` or change the conditions under which `builder.build()` is called (e.g., adding a check for a specific setting).

## Contracts & pitfalls
- The `build()` method relies on `form.valid()` being accurate; invalid forms will result in no build execution.
- The `close()` method will only emit `closed` if `progress()` is null, meaning the dialog cannot be closed while a build is actively running.
- The `remember()` method uses `console.warn` for save failures, meaning build options might not persist if `builder.saveSettings` fails, but the build itself will complete.
- The `fileName` computed property relies on `project().slug` and `form()?.version()` being available; if `form()` is null, the slug is used as a fallback.

## Configuration
No configuration.
