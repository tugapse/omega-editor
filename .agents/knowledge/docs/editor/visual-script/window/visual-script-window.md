# VisualScriptWindow (`src/editor/visual-script/window/visual-script-window.ts`)

This component manages the entire user interface for visual scripting, integrating the node graph canvas, variable panels, code preview, and save/build functionality within a dedicated editor window.

## Look here to
- How to open the visual script window for a specific project and file.
- Where to implement logic for saving the visual script graph.
- How to trigger a TypeScript build after saving the visual script.
- How the debug script emission setting (`visualScripting.emitDebugScripts`) is controlled and applied.
- Where to handle keyboard shortcuts for saving (Ctrl+S/Cmd+S).

## Not here
- The definition of the node graph canvas itself: see [../../node-graph/canvas/graph-canvas.md](/editor/visual-script/window/node-graph/canvas/graph-canvas.md).
- The structure of the visual script file object: see [../files/visual-script-files.service.md](/editor/visual-script/window/../files/visual-script-files.service.md).
- The logic for node properties: see [../properties/vs-node-properties.md](/editor/visual-script/window/../properties/vs-node-properties.md).

## How it works
### Initializing the Window
1. `VisualScriptWindow.open` is called via `WindowService` to instantiate the window, passing `projectId` and `file`.
2. `ngAfterViewInit` triggers the `load()` method.
3. `load()` calls `this.files.load(projectId, file)` to fetch the graph data.
4. Upon successful load, `this.state.load()` initializes the internal state, and `this.status` is set to 'ready'.
5. `requestAnimationFrame` ensures the `canvas()` is framed after initialization.
6. If loading fails, `this.status` is set to 'failed'.

### Saving and Building
1. The `save()` method is triggered (e.g., via Ctrl+S).
2. It first checks if `this.status()` is 'ready'.
3. `this.status` is set to 'saving'.
4. `this.files.save()` persists the current graph state.
5. If saving succeeds, `this.explorer.refresh()` updates the asset view.
6. If the state is unchanged, `this.state.markSaved()` is called.
7. If `this.state.result().code` exists, `this.builds.build()` is called to compile the script.
8. The UI shows a success or failure notice based on the build result.
9. Finally, `this.status` is reset to 'ready'.

### Debug Script Toggling
1. `toggleDebugScripts(enabled)` updates the internal `debugScripts` signal and modifies `this.editorSettings.settings.visualScripting`.
2. `this.editorSettings.apply()` persists the setting change.
3. If disabling scripts (`!enabled`), `this.files.cleanDebugScripts()` is called, followed by `this.explorer.refresh()`.
4. If enabling scripts, `this.builds.build()` is called, and `this.explorer.refresh()` is executed.

## Changing it
### Modifying the Save Trigger
1. Update the `onKey` method to listen for a different key combination or key.
2. Ensure `this.save()` correctly handles the new trigger event propagation.

### Changing the Post-Save Behavior
1. Modify the `save()` method to call a different service or function after `this.files.save()` succeeds.
2. If changing the build step, ensure the new logic correctly handles the return value from `this.builds.build()`.

### Altering Window Opening Logic
1. Modify the static `VisualScriptWindow.open` method to change the `kind` or the logic used in the matching predicate for `windows.openOnceWhere`.

## Contracts & pitfalls
- The component relies on `VisualScriptState` being correctly initialized and updated by `this.files.load()` and `this.files.save()`.
- `canClose()` relies on `this.state.dirty()` being accurate; if state tracking is broken, users may lose unsaved work.
- The `save()` method assumes that if `this.state.result().code` exists, a build is desired; this dependency should be verified.
- The `canvas()` view child must be available before calling `frame()` or `openPaletteAtCentre()`, which is guaranteed by `ngAfterViewInit`.

## Configuration
- `visualScripting.emitDebugScripts`: Controls whether debug scripts are generated. Default when unset is not explicitly defined in the code, but it is read from `EditorSettingsService`.
