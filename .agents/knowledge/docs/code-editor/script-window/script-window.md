# ScriptWindow (`src/code-editor/script-window/script-window.ts`)

This component manages the lifecycle, display, and interaction of a single script file within a dedicated editor window, handling loading, saving, compilation checks, and type validation.

## Look here to
- How to open or bring the script window to the front using `ScriptWindow.open`.
- What triggers the saving and compilation process when the user presses Ctrl+S.
- How to ensure the window can close when there are unsaved changes (`canClose`).
- Where to find the logic for loading all necessary scripts and typings for the project.
- How to manage the state transitions (`loading`, `ready`, `saving`, `saved`, `error`) of the window.

## Not here
- The definition of the editor's windows: handled by the window service ([editor/shell/window/window.service.md]).
- The structure of the project itself: managed by the `projectId` input.
- The specific content of script files: retrieved via `AssetCodeService` ([../asset-code.service.md]).
- The visual script file reading logic: handled by `VisualScriptFilesService` ([editor/visual-script/files/visual-script-files.service.md]).

## How it works
### Loading the Script Window
1. `ScriptWindow.open` is called to open or focus the window, passing `projectId` and `path` inputs.
2. `ngAfterViewInit` triggers `load()`.
3. `load()` concurrently reads scripts (`code.readScripts`), visual scripts (`visualScripts.readCompiledScripts`), and engine typings (`code.engineTypings`).
4. If scripts are found, the component finds the specific script matching `this.path`.
5. All scripts and visual scripts are retained in Monaco, and `this.held` is populated.
6. `this.monaco.createScriptEditor` initializes the editor, linking it to `this.save` on content change.
7. The specific script content is loaded into the editor model.
8. `this.show('ready', '')` updates the status.
9. If any step fails, `this.show('error', ...)` is called.

### Saving and Validating the Script
1. The `onKey` handler intercepts Ctrl+S, preventing default actions and calling `this.save()` if not repeated.
2. `save()` checks if the script exists and is not already saving.
3. The current editor text is retrieved and passed to `code.saveScript` to persist changes.
4. If saving succeeds, type errors are checked using `monaco.typeErrors` across all held scripts.
5. If type errors exist, the window shows an error status.
6. If no type errors, `builds.build` is called to compile the project.
7. If the build succeeds, the window shows a 'saved' status; otherwise, it shows a build failure error.

## Changing it
### Modifying Save Behavior
1. Change the logic inside `save()` to alter when `this.dirty.set(false)` is called (e.g., only after successful type checking).
2. If the save logic changes, ensure the `onKey` handler correctly triggers the new save flow.
3. If the compilation step must change, update the call to `this.builds.build(this.projectId)` and handle the resulting `problem` structure.

### Changing Initial Load Dependencies
1. Modify the `Promise.all` call within `load()` to include or exclude calls to `code.readScripts` or `visualScripts.readCompiledScripts`.
2. If a new dependency is added, ensure the necessary service injection (`inject(...)`) is present.
3. If the structure of the returned data changes (e.g., `scripts` no longer contains `path`), update the subsequent logic that uses `scripts.find((s) => s.path === this.path)`.

## Contracts & pitfalls
- The component relies on `this.projectId` and `this.path` being provided as required inputs upon instantiation.
- The `canClose()` method relies on `this.dirty()` being accurate; if content changes are made but `this.changes` is not correctly wired, closing might proceed without warning.
- `ngOnDestroy` explicitly reverts unsaved changes back to `this.script.content` if `this.dirty()` is true, meaning any unsaved work is discarded upon window closure.
- The `onKey` handler requires the event to be non-repeated (`!event.repeat`) to trigger a save, otherwise, it is ignored.

## Configuration
No configuration.
