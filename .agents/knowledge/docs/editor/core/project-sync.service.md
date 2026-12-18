# ProjectSyncService (`src/editor/core/project-sync.service.ts`)

This service manages background synchronization for a project, detecting external changes via conditional HTTP polling and automatically recompiling associated scripts when necessary.

## Look here to
- How do I trigger a manual check for external project updates?
- Where is the logic to check if `Scripts/*.ts` are newer than `Build/scripts.js`?
- How can I hook into the system when scripts are successfully recompiled?
- What happens when the service starts up for a new project ID?
- How is the polling interval configured for detecting external changes?

## Not here
- The specific API calls to fetch project revisions are handled by [ProjectService](/app/api/services/project.service.md).
- The actual compilation process is managed by [BrowserCompilerService](/code-editor/browser-compiler.service.md).
- The definition of which files are scripts or the bundle path is in [ScriptPaths](/code-editor/script-paths.md).
- Displaying notifications is handled by [ToastService](/editor/shell/toast/toast.service.md).

## How it works
### Starting Synchronization
1. `start(projectId, handlers)` is called, stopping any existing timer and setting the `projectId`.
2. Event listeners for `focus` and `visibilitychange` are attached to `window` and `document`.
3. `setInterval` is set to call `poll()` every `POLL_INTERVAL_MS` only when the document is visible.
4. `bootstrap(projectId)` is called, which first calls `captureRevision(projectId)` to establish initial state.
5. `compileScriptsIfStale(projectId)` is called; if it returns true, `handlers.onScriptsRecompiled` is executed.

### Background Polling Loop
1. `poll()` is called (either by interval, focus, or visibility change).
2. If `busy` is true or `projectId` is null, the function returns early.
3. `this.busy` is set to true.
4. `projects.getRevision(projectId, this.lastEtag)` is called to check for changes using the stored ETag.
5. If the response body revision (`rev`) is different from `this.lastRevision`:
    a. `this.lastRevision` is updated to `rev`.
    b. `compileScriptsIfStale(projectId)` is executed.
    c. If compilation succeeds, `handlers.onScriptsRecompiled` is called; otherwise, a "project updated" toast is shown.
    d. `handlers.onExternalChange` is called.
6. If the response is 304 Not Modified, the polling continues silently.
7. `this.busy` is set to false in the `finally` block.

### Script Compilation Flow
1. `compileScriptsIfStale(projectId)` retrieves all assets for the project via `assets.listAssets(projectId)`.
2. It identifies all script assets using `ScriptPaths.isScript` and finds the latest `updatedAt` among them.
3. It checks if the bundle asset exists and if the latest script is newer than the bundle's `updatedAt`. If not stale, it returns false.
4. It reads all script contents using `code.readScripts(projectId)`.
5. If the entry script exists, it maps paths to content and calls `compiler.bundle(map, ENTRY_SCRIPT)`.
6. If compilation fails (null code or errors), a toast is shown, and false is returned.
7. If successful, `code.publishBundle(projectId, result.code)` is called, followed by `captureRevision(projectId)`, and a success toast is shown, returning true.

## Changing it
### Adjusting Polling Frequency
1. Modify the `POLL_INTERVAL_MS` constant at the top of the file.
2. No other files need modification as this controls the internal timer logic.

### Changing the Revision Check Endpoint
1. Modify the `projects.getRevision` call within `captureRevision` or `poll` to target a different endpoint.
2. Ensure the expected response structure (headers for ETag, body for revision) remains compatible with the current logic.

## Contracts & pitfalls
- The service relies on `window` and `document` being available for event listeners; behavior outside a browser environment will default to polling only via `setInterval`.
- The `poll()` function silently ignores transient network errors unless the error is not a 304 Not Modified response.
- `compileScriptsIfStale` assumes that if `ENTRY_SCRIPT` is missing, no compilation should occur, even if other scripts exist.
- The initial `bootstrap` handles compilation failure non-fatally by catching all errors.

## Configuration
No configuration.
