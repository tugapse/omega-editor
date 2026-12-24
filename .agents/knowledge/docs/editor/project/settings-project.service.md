# SettingsProject (`editor/project/settings-project.service.ts`)

This service manages which project's settings are currently displayed, either the actively open project or a specifically selected one.

## Look here to
- How to programmatically switch the displayed project settings to a specific ID.
- Where the currently displayed project ID is derived from (active vs. explicitly shown).
- How to ensure the service reflects the active project when no specific project is shown.

## Not here
- The definition or retrieval of project settings data itself (handled by the project entity/state).
- The logic for determining the active project ID (handled by [editor/core/editor-state.service.ts](/editor/core/editor-state.service.md)).

## How it works
### Determining the active project ID
1. The `id` computed property first checks the internal `shown` signal.
2. If `shown` is null, it falls back to retrieving the `activeProject()` ID from the injected `EditorStateService`.
3. The result is the project ID currently being managed by this service.

### Setting the displayed project
1. The `show(projectId: string | null)` method updates the internal `shown` signal with the provided `projectId`.

## Changing it
### Changing the default fallback behavior
1. Modify the logic within the `id` computed property to change the fallback source when `this.shown()` is null.
2. Ensure the new fallback source is compatible with the expected return type (`string | null`).

## Contracts & pitfalls
- The `id` computed property relies on `EditorStateService.activeProject()` returning a valid project object or null.
- Setting `shown` to `null` causes the service to revert to using the active project determined by [editor/core/editor-state.service.ts](/editor/core/editor-state.service.md).

## Configuration
No configuration.
