# ScriptWindow (`src/code-editor/script-window/script-window.ts`)

This component manages the display, editing, saving, and compilation lifecycle of a single script file within a dedicated editor window.

## Look here to
- How to open or bring a specific script's window to the front using `ScriptWindow.open`.
- Where to hook into the save process to trigger type checking and compilation.
- How to ensure the editor window correctly handles unsaved changes before closing (`canClose`).
- What services are responsible for reading existing script content and project typings.

## Not here
- The definition of the project structure or script paths: defined in `../script-paths`.
- The logic for opening windows: handled by `WindowService` ([editor/shell/window/window.service.md]).
- The implementation of Monaco editor features: provided by `MonacoService` ([../monaco.service.md]).
- The structure of the script file itself: defined by `ScriptFile` in `AssetCodeService` ([../asset-code.service.md]).

## How it works
### Initializing the Window
1. `ScriptWindow.open` is called to open or find an existing window instance, passing `projectId` and `path`.
2. `ngAfterViewInit` triggers `load()`.
3. `load()` concurrently reads scripts (`code.readScripts`), visual scripts (`visualScripts.readCompiledScripts`), and engine typings (`code.engineTypings`).
4. If successful, it updates Monaco's IntelliSense definitions with the loaded typings.
5. It finds the specific `ScriptFile` matching the input `path`.
6. It retains models for all scripts and visual scripts in `held` and updates Monaco.
7. It creates the `editor` instance, linking its content change listener to set `dirty` to true.
8. The window status is set to 'ready'.

### Saving and Compiling
1. Calling `save()` checks if the script exists and if the status is not 'saving'.
2. The status is set to 'saving'.
3. The current editor text is retrieved and saved via `code.saveScript`.
4. If saving succeeds, type errors are checked using `monaco.typeErrors` against the held script paths.
5. If no type errors, the project is built using `builds.build`.
6. The status is updated to 'saved' or an error is shown if type checking or building fails.

### Cleanup
1. `ngOnDestroy` sets `closed` to true.
2. The content change listener (`changes`) is disposed.
3. If the script is dirty, the editor model is reset to the last saved content (`this.script.content`).
4. The editor is disposed, and all retained models in `held` are released via `monaco.releaseModel`.

## Changing it
### Modifying the Save/Compile Trigger
1. Update the callback passed to `this.monaco.createScriptEditor` in `load()` to reflect the new save logic.
2. If the save logic changes, ensure `canClose()` correctly reflects the new definition of "dirty" state.

### Changing Script Loading Sources
1. Modify the `Promise.all` call within `load()` to include or exclude calls to `code.readScripts` or `visualScripts.readCompiledScripts`.
2. If a new source needs to be read, ensure the resulting data structure is compatible with how `this.script` and `this.held` are populated.

## Contracts & pitfalls
- The `projectId` and `path` inputs must be provided (`required: true`).
- The `canClose()` method relies on `this.dirty()` being accurate; if content changes are not correctly registered via `onDidChangeContent`, closing might allow unsaved work to be lost.
- The `load()` method assumes that `code.readScripts` and `code.engineTypings` will return data structures that allow finding the target script by `path`.
- Unsaved edits are explicitly dropped upon destruction (`ngOnDestroy`) by resetting the editor model to `this.script.content`.

## Configuration
No configuration.
