# ScriptWindow (`src/code-editor/script-window/script-window.ts`)

This component manages the display, editing, saving, and compilation lifecycle of a single script file within a dedicated editor window.

## Look here to
- How to open or bring the `ScriptWindow` to the front using `WindowService`.
- Where to hook into the editor's content change detection to mark the script as dirty.
- The sequence of operations required when calling `save()` to ensure type checking and build compilation.
- How to properly clean up Monaco editor instances and model retainers on component destruction.

## Not here
- The definition of project structure or script paths: defined in `../script-paths` (`SCRIPTS_DIR`).
- The core logic for saving script content to disk: handled by `AssetCodeService` (`AssetCodeService`).
- The logic for running the full project build: handled by `ScriptBuildService` (`ScriptBuildService`).
- The mechanism for opening windows: handled by `WindowService` (`editor/shell/window/window.service.md`).

## How it works
### Opening the Script Window
1. `ScriptWindow.open` is called, which uses `WindowService.openOnceWhere` to either open a new window or bring an existing one to the front, passing `projectId` and `path` as inputs.
2. Upon initialization, `ngAfterViewInit` calls `monaco.loadDependencies()`, which triggers the `load()` method.
3. `load()` fetches all scripts and typings using `code.readScripts` and `code.engineTypings()`.
4. It updates Monaco's IntelliSense definitions using the fetched typings.
5. It finds the specific script instance matching the input `path` and retains all script models using `monaco.retainModel`.
6. It creates the editor instance using `monaco.createScriptEditor`, passing a callback that executes `this.save()` on content change.
7. The model is set, and `onDidChangeContent` is subscribed to set `this.dirty` to true.
8. The status is set to 'ready'.

### Saving and Compiling
1. `save()` is called (either manually or via editor change). It checks if the script is loaded and not already saving.
2. The current text content from the editor model is retrieved.
3. `code.saveScript` is called to persist the text. If this fails, an error status is shown.
4. If saving succeeds, `this.dirty` is set to false.
5. `monaco.typeErrors` is called using `this.held` paths to check for type errors. If errors exist, an error status is shown.
6. `builds.build(this.projectId)` is called. If a build problem exists, an error status is shown.
7. If all checks pass, the status is set to 'saved'.

## Changing it
### Modifying the Save/Compile Trigger
1. Change the callback passed to `monaco.createScriptEditor` in `load()` to trigger a different action instead of `this.save()`.
2. Update the logic inside `save()` if the new trigger requires different input data (e.g., if it needs to check a specific state signal instead of just `this.script`).

### Changing Window Opening Behavior
1. Modify the predicate function within `ScriptWindow.open` to change the criteria for determining if a window already exists.
2. Adjust the `title` generation logic in `ScriptWindow.open` if the display name needs to change based on `path`.

## Contracts & pitfalls
- The component relies on `projectId` and `path` inputs being present (`required: true`).
- The `load()` method assumes that `code.readScripts` will return an array containing an object whose `path` matches `this.path`.
- When `ngOnDestroy` runs, if `this.dirty()` is true, the editor model is forcefully reset to `this.script.content` to prevent data loss from being discarded silently.
- The editor relies on `monaco.createScriptEditor` to correctly wire up the `onDidChangeContent` listener to set `this.dirty`.

## Configuration
No configuration.
