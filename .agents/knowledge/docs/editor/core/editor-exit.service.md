# EditorExitService (`src/editor/core/editor-exit.service.ts`)

This service manages the various exit paths from the editor, primarily by checking for unsaved changes and navigating the user to the appropriate view (project, project list, or login).

## Look here to
- How do I navigate to the currently active project view from the editor?
- What is the flow for logging out of the application?
- How can I check if the user has unsaved changes before leaving?
- Where is the logic to prompt the user about unsaved work when exiting?

## Not here
- The definition of an active project: managed by `EditorStateService` ([./editor-state.service.md]).
- The actual logout API call: handled by `AuthService` ([app/api/services/auth.service.md]).
- The mechanism for asking the user confirmation: provided by `AssetsExplorerService` ([editor/assets/explorer/assets-explorer.service.md]).
- The state of scene changes: tracked by `SceneDirtyService` ([editor/scene/history/scene-dirty.service.md]).

## How it works
### Navigating to Project
1. `toProject()` is called.
2. It retrieves the `activeProject` from `EditorStateService`.
3. It calls `mayLeave()` to check for unsaved changes.
4. If `mayLeave()` returns true, it navigates using `router.navigate` to `/home/:project.id` or `/home` if no project is active.

### Navigating to Project List
1. `toProjects()` is called.
2. It calls `mayLeave()` to check for unsaved changes.
3. If `mayLeave()` returns true, it navigates using `router.navigate` to `/home`.

### Logging Out
1. `logOut()` is called.
2. It calls `mayLeave()` to check for unsaved changes; if false, it exits immediately.
3. It awaits the result of `auth.logout()` using `firstValueFrom`.
4. It navigates using `router.navigate` to `/login`.

### Checking Leave Permission
1. `mayLeave()` is called.
2. It checks `dirty.dirty()`. If false, it returns true immediately.
3. If dirty, it calls `explorer.ask()` to prompt the user for leaving.
4. If the user confirms leaving (`leave` is true), it calls `dirty.markClean()`.
5. It returns the user's decision (`leave`).

## Changing it
### Modifying the navigation target on exit
1. Change the project ID retrieval logic within `toProject()` if the project identification changes.
2. Ensure `EditorStateService` ([./editor-state.service.md]) is updated to reflect the new project structure.
3. Verify that the target routes (`/home/:id` or `/home`) are correctly configured in the application routing setup.

### Altering the unsaved change prompt behavior
1. Modify the call to `explorer.ask()` within `mayLeave()` to change the prompt text or options.
2. Ensure the `tr()` function from `scoped('editor.exit')` ([i18n/i18n.md]) provides the correct localized strings for the prompt.
3. If the logic for marking clean needs to change, modify `dirty.markClean()` usage.

## Contracts & pitfalls
- `mayLeave()` relies entirely on `SceneDirtyService.dirty()` to determine if a prompt is necessary.
- `toProject()` assumes `state.activeProject()` returns a valid object or null/undefined that the router can handle for navigation.
- The `logOut()` flow requires successful completion of `auth.logout()` before navigation to `/login`.
- The `explorer.ask()` call is asynchronous and dictates the flow; failure to await it will lead to incorrect state transitions.

## Configuration
No configuration.
