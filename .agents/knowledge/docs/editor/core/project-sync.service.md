# ProjectSyncService (`src/editor/core/project-sync.service.ts`)

This service manages the synchronization of project state by conditionally polling the backend for revisions and automatically recompiling scripts when source assets change.

## Look here to
- How to trigger a manual check for external project changes?
- Where is the logic to check if `Scripts/*.ts` is newer than `Build/scripts.js`?
- How to ensure the service starts polling when the user focuses the browser tab?
- What happens when an automatic script compilation fails?
- How to execute a write operation while preventing background polling interference?

## Not here
- The specific API endpoint for fetching project revisions: handled by `ProjectService` ([app/api/services/project.service.md]).
- The logic for determining if an asset is a script or visual script: handled by `ScriptPaths` ([code-editor/script-paths.md]) and `VisualScriptFilesService` ([editor/visual-script/files/visual-script-files.service.md]).
- The actual compilation process: handled by `BrowserCompilerService` ([code-editor/browser-compiler.service.md]).

## How it works
### Starting the Sync Polling
1. `start(projectId, handlers)` is called, which first calls `stop()` to reset state.
2. It sets up event listeners for `focus` and `visibilitychange` on the window/document.
3. It initializes `setInterval` to call `poll()` every `POLL_INTERVAL_MS` only if `document.visibilityState === 'visible'`.
4. It calls `bootstrap(projectId)` to perform initial setup.

### Initial Bootstrap and Compilation
1. `bootstrap(projectId)` calls `captureRevision(projectId)` to fetch the initial revision and ETag.
2. It calls `compileScriptsIfStale(projectId)` to check for and compile scripts if necessary.
3. If compilation succeeds and the project ID matches, it triggers `handlers.onScriptsRecompiled?()`.

### Background Polling for External Changes
1. `poll()` is called periodically or on focus/visibility change.
2. It checks if `this.projectId` is set and if `this.busy` is false.
3. It calls `projects.getRevision(projectId, this.lastEtag)` to fetch the latest revision, using the stored ETag for conditional requests.
4. If the returned revision (`rev`) differs from `this.lastRevision`:
    a. `this.lastRevision` is updated.
    b. `compileScriptsIfStale(projectId)` is called. If it returns true, `handlers.onScriptsRecompiled?()` is called; otherwise, `toast.show(tr('status.project_updated'))` is shown.
    c. `handlers.onExternalChange?.()` is called.
5. If the response is a 304 Not Modified, the polling continues silently.

### Executing an Own Write Operation
1. `own(write)` first calls `poll()` to ensure the latest state is known before starting the write.
2. It sets `this.busy = true` to block incoming polls.
3. It executes the provided `write()` function.
4. In the `finally` block, it calls `captureRevision(this.projectId)` to record the revision after the write, and resets `this.busy = false`.

## Changing it
### Adjusting Polling Frequency
1. Modify the `POLL_INTERVAL_MS` constant.
2. Ensure any dependent UI components that rely on the polling interval are updated if necessary.

### Modifying Script Compilation Logic
1. Change the asset filtering logic within `compileScriptsIfStale` to include or exclude specific asset types.
2. Update the check for the bundle existence or the logic for determining `latestScript` within `compileScriptsIfStale`.

## Contracts & pitfalls
- The service relies on `window` and `document` being available for event listeners; behavior outside a browser environment will default to polling only via `setInterval` if `typeof window === 'undefined'` is not handled correctly in the calling context.
- `own()` must be used when performing writes to ensure the revision is captured immediately after the write completes.
- The polling logic silently ignores transient network errors, meaning temporary connectivity loss will not trigger a state update notification.
- The initial load (`bootstrap`) catches errors during revision capture or compilation non-fatally.

## Configuration
No configuration.
