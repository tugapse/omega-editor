# ProjectSyncService (`src/editor/core/project-sync.service.ts`)

This service manages background synchronization of project state by conditionally polling the backend for revisions and automatically recompiling project scripts when source files change.

## Look here to
- How do I start or stop the background synchronization process for a specific project ID?
- Where is the logic to check if `Scripts/*.ts` are newer than `Build/scripts.js` and trigger a recompile?
- How can I hook into events when an external change is detected or scripts are recompiled?
- What is the mechanism for detecting project updates using ETag and revision numbers?
- How should I wrap a user action to ensure the project revision is captured after the action completes?

## Not here
- The specific API calls to fetch project revisions are handled by [ProjectService](/app/api/services/project.service.md).
- The logic for compiling TypeScript to JavaScript is in [BrowserCompilerService](/code-editor/browser-compiler.service.md).
- The definition of which files are scripts or the bundle path is in [ScriptPaths](/code-editor/script-paths.md).
- Displaying status messages is handled by [ToastService](/editor/shell/toast/toast.service.md).

## How it works
### Starting Synchronization
1. `start(projectId, handlers)` is called, which first calls `stop()` to clear any existing timers/listeners.
2. It sets the `projectId`, `handlers`, and resets `lastEtag` and `lastRevision`.
3. It registers `onFocus` and `onVisibility` listeners to trigger `poll()` when the tab gains focus or becomes visible.
4. It initiates a `setInterval` polling loop that calls `poll()` every 5000ms only if the document is visible.
5. It calls `bootstrap(projectId)` to perform initial state checks.

### Initial Bootstrap
1. `bootstrap(projectId)` first calls `captureRevision(projectId)` to establish the initial state.
2. It then calls `compileScriptsIfStale(projectId)` to check for initial script compilation needs.
3. If compilation succeeds and the project ID matches, it invokes `handlers.onScriptsRecompiled`.

### Background Polling Loop
1. `poll()` checks if `projectId` is set and if the service is not currently `busy`.
2. It calls `projects.getRevision(projectId, this.lastEtag)` to fetch the latest revision, passing the stored ETag for conditional requests.
3. If the response indicates a change (`rev !== this.lastRevision`), it updates `lastRevision`.
4. It calls `compileScriptsIfStale(projectId)`: if compilation succeeds, it invokes `handlers.onScriptsRecompiled`; otherwise, it shows a 'project_updated' toast.
5. It invokes `handlers.onExternalChange()`.
6. It handles HTTP 304 responses as normal (no change).

### Script Compilation Check
1. `compileScriptsIfStale(projectId)` lists all assets for the project using `assets.listAssets(projectId)`.
2. It identifies all script assets using `ScriptPaths.isScript` and finds the latest `updatedAt`.
3. It checks if the bundle asset (`BUNDLE_PATH`) is missing or if the latest script is newer than the bundle's `updatedAt`.
4. If stale, it reads all script contents using `code.readScripts(projectId)`.
5. If the entry script exists, it bundles the content using `compiler.bundle(map, ENTRY_SCRIPT)`.
6. If compilation succeeds, it publishes the code via `code.publishBundle(projectId, result.code)` and calls `captureRevision(projectId)` before notifying handlers.

### Wrapping User Writes
1. `own(write)` first calls `poll()` to ensure the latest external state is known before executing the provided write function.
2. It executes the provided `write()` function.
3. In the `finally` block, it calls `captureRevision(this.projectId)` to ensure the local write is reflected in the project's revision history.

## Changing it
### Modifying Polling Frequency
1. Change the constant `POLL_INTERVAL_MS` at the top of the file.
2. If the change affects how visibility is checked, review `onVisibility` and the `setInterval` callback logic in `start()`.

### Changing Script Compilation Trigger
1. Modify the logic inside `compileScriptsIfStale(projectId)` to change the criteria for staleness (e.g., checking against a different file or asset type).
2. If the required asset listing changes, update the filtering logic using `ScriptPaths.isScript` or the asset path checks against `BUNDLE_PATH`.

### Altering Post-Update Behavior
1. To change what happens when an external change is detected, modify the logic inside `poll()` where `this.handlers.onExternalChange?.()` is called.
2. If you need to change the compilation outcome notification, modify the toast call inside `poll()` or `compileScriptsIfStale()`.

## Contracts & pitfalls
- The service relies on the browser environment (`window`, `document`) being available for polling listeners; behavior outside the browser context will only execute the `bootstrap` logic.
- `captureRevision` handles backend errors by ignoring them, meaning transient network issues during polling will not halt the service, but the state might lag.
- `compileScriptsIfStale` assumes that if `ENTRY_SCRIPT` is missing, no compilation should occur, even if other scripts are newer.
- The `own` method guarantees that `captureRevision` runs after the write, even if the write throws an error, due to the `finally` block.

## Configuration
No configuration.
