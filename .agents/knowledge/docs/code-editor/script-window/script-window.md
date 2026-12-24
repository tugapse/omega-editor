# ScriptWindow (`src/code-editor/script-window/script-window.ts`)

This component manages the UI and lifecycle for displaying a single script file within a dedicated editor window, handling loading, editing, saving, and compilation checks.

## Look here to
- How to programmatically open or bring a specific script window to the front using `ScriptWindow.open`.
- What triggers the saving and compilation process when the script content changes.
- How to check if the window can be closed safely, considering unsaved changes.
- Where to find the logic for loading all necessary script files and typings for IntelliSense.
- How to handle the cleanup of Monaco editor instances and retained models upon component destruction.

## Not here
- The definition of the project structure or script paths: defined in `../script-paths` (SCRIPTS_DIR).
- The core window management logic: handled by `WindowService` ([editor/shell/window/window.service.md]).
- The specific implementation of Monaco editor interactions: handled by `MonacoService` ([../monaco.service.md]).
- The logic for saving script content to disk: handled by `AssetCodeService` ([../asset-code.service.md]).

## How it works
### Initialization Flow
1. `ngAfterViewInit` calls `this.monaco.loadDependencies()`, which eventually triggers `this.load()`.
2. `load()` fetches all scripts and typings using `this.code.readScripts()` and `this.code.engineTypings()`.
3. It updates Monaco's IntelliSense definitions with the fetched typings.
4. It finds the specific script instance matching `this.path` and retains all scripts in Monaco's model system (`this.held`).
5. It creates the editor instance using `this.monaco.createScriptEditor`, passing a callback to `this.save()` for content changes.
6. It sets up the content change listener (`model.onDidChangeContent`) to set `this.dirty` to true.
7. The status is set to 'ready'.

### Saving and Compiling Flow
1. `save()` is called (e.g., on editor change or manual trigger).
2. It checks if the script exists and if the status is not 'saving'.
3. The current editor text is retrieved.
4. `this.code.saveScript()` is called to persist the content.
5. If saving succeeds, it checks for type errors using `this.monaco.typeErrors(this.held)`. If errors exist, it shows an error status.
6. If no type errors, it runs the build process via `this.builds.build(this.projectId)`. If a build problem exists, it shows an error status.
7. If both succeed, the status is set to 'saved' and `this.dirty` is set to false.

### Cleanup Flow
1. `ngOnDestroy` sets `this.closed = true`.
2. The content change listener (`this.changes`) is disposed.
3. If `this.dirty()` is true, the editor model is reverted to the last saved content (`this.script.content`).
4. The editor instance is disposed via `this.monaco.disposeScriptEditor(this.editor)`.
5. All retained models are released via `this.monaco.releaseModel(path)` for every path in `this.held`.

## Changing it
### Modifying the Save/Compile Trigger
1. Change the callback passed to `this.monaco.createScriptEditor` in `load()` to call a different method instead of `this.save()`.
2. If changing the trigger, ensure any necessary state updates (like setting `this.dirty`) are handled correctly in the new callback logic.

### Altering Window Opening Behavior
1. Modify the static `ScriptWindow.open` method to change how the title or footer is derived from `path`.
2. If changing the logic, ensure the `windows.openOnceWhere` predicate logic remains compatible with the new inputs.

## Contracts & pitfalls
- The component relies on `projectId` and `path` inputs being present (`required: true`).
- The `canClose()` method relies on `this.dirty()` being accurate; if content changes are not correctly registered as dirty, closing might be permitted prematurely.
- Upon destruction (`ngOnDestroy`), unsaved changes are explicitly dropped by reverting the model to `this.script.content`.
- The `load()` method assumes that `this.code.readScripts()` and `this.code.engineTypings()` will return arrays/values that can be processed sequentially or in parallel.

## Configuration
No configuration.
