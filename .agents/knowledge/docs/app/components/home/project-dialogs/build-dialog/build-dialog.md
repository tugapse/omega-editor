# BuildDialog (`src/app/components/home/project-dialogs/build-dialog/build-dialog.ts`)

Orchestrates the project build lifecycle, managing the configuration form, the build progress state, and the final artifact download.

## Look here to
- modify the steps required to initiate a project build
- change the default file name format for downloaded game zips
- update how build settings (e.g., version, start scene) are persisted to the backend
- debug issues where the build dialog fails to load project files
- adjust the UI behavior during active build processes

## Not here
- Core build logic and file processing: handled by the `GameBuildService` ([game-build/game-build.service.ts](/game-build/game-build.service.ts)).
- Color format conversions: handled by `HexColor` ([shared/hex-color.ts](/shared/hex-color.ts)).

## How it works
### Initializing the form
1. `ngOnInit` triggers `load()`.
2. `load()` calls `GameBuildService` to fetch project files, current settings, and the loading scene.
3. The background color is sourced from `EditorSettingsService`.
4. A new `BuildForm` instance is created and set to the `form` signal, rendering the UI.

### Building the game
1. `build()` checks `form.valid()` and ensures no existing `progress` is active.
2. An `AbortController` is instantiated to allow cancellation.
3. The `GameBuildService.build` method is called with a progress callback that updates the `progress` signal.
4. On success, `result` is stored, the file is triggered for download via `FileDownloadService`, and `remember()` saves the used settings.
5. On error, the `error` signal is populated using `ErrorText`.

## Changing it
### Updating persistent build settings
1. Modify `remember()` to include new fields from the `form` options.
2. Update the `HomeService.update` call to include the new data in the `settings` payload.

### Adjusting build termination logic
1. Modify `cancel()` or `ngOnDestroy` to handle additional cleanup if the build service adds new ephemeral resources.
2. Ensure the `abort` signal is passed correctly to any new asynchronous steps in `GameBuildService`.

## Contracts & pitfalls
- The `close()` method prevents closing the dialog while `progress()` is non-null to prevent accidental termination of active builds.
- `AbortController` must be properly managed; calling `abort()` inside `ngOnDestroy` is required to prevent background tasks from hanging or updating signals on a destroyed component.
- The `fileName` computed property relies on the existence of the `form`; ensure `form` is not accessed before it is initialized.

## No configuration.
