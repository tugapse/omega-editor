# ProjectSettingsService (`src/editor/project/project-settings.service.ts`)

This service manages the settings for the currently open project, handling loading from storage, applying them to the engine, and saving changes back to storage.

## Look here to
- How do I force a reload of the project settings when the project ID changes?
- Where do I modify the logic for saving settings changes to disk?
- How can I check if the project settings have successfully loaded or failed to load?
- What is the mechanism to apply loaded settings to the running engine?

## Not here
- The structure and default values of settings: defined in [runtime/project-settings.md](/runtime/project-settings.md).
- The implementation of the toast notification system: located in [editor/shell/toast/toast.service.md](/editor/shell/toast/toast.service.md).
- The internationalization keys used for error messages: managed by [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Initializing and Reacting to Project Change
1. The service initializes, setting up internal state variables (`projectId`, `path`, `saving`).
2. An `effect` runs, monitoring `this.project.id()`.
3. If the current project ID differs from `this.projectId`, `reload()` is called.

### Loading Project Settings
1. `reload()` is called, resetting `ready` and `failed` signals.
2. It attempts to read settings and path using `this.store.read(projectId)` from `ProjectSettingsStore`.
3. If successful, `this.path` is set, `this.settings` is updated via `show()`, and `ready` is set to true.
4. If an error occurs during reading, `failed` is set to true.

### Changing and Saving Settings
1. `change(changes)` is called, but only if `this.ready()` is true.
2. A new settings object (`next`) is created by merging current settings with `changes` using `ProjectSettingsData.read()`.
3. `this.show(next)` updates the local state and applies settings to the engine.
4. The save operation is queued onto `this.saving` to ensure sequential writes.
5. `this.store.write(projectId, next, path)` is executed asynchronously.
6. If writing fails, `toast.error(tr('error.not_saved'))` is called.

### Flushing Saves
1. `flush()` returns `this.saving`, allowing callers to wait for the most recent write operation to complete.

## Changing it
### Modifying the Settings Loading Logic
1. Modify the `try...catch` block within `reload()` to alter error handling or data fetching logic.
2. Ensure that if the project ID changes during the asynchronous read, the early exit condition (`if (this.projectId !== projectId) return;`) is respected.
3. If the path is critical for loading, update how `this.path` is managed upon successful read.

### Altering the Save Trigger or Behavior
1. Modify the guard condition in `change()` to control when saving is attempted (e.g., checking for specific changes).
2. Adjust how `this.saving` is chained to control save concurrency or batching.
3. Change the error reporting mechanism by modifying the call to `this.toast.error()` inside the `catch` block of the save operation.

## Contracts & pitfalls
- The `change()` method will not save if `this.ready()` is false.
- The `reload()` function relies on `this.project.id()` being stable during the asynchronous read; if the ID changes mid-read, the operation is aborted.
- Changes made via `change()` are queued sequentially via `this.saving`; concurrent calls to `change()` will execute saves one after another.
- The `show()` method is responsible for both updating the internal `settings` signal and calling `ProjectSettingsData.apply(settings)` to affect the engine state.

## Configuration
No configuration.
