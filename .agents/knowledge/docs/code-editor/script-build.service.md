# ScriptBuildService (`src/code-editor/script-build.service.ts`)

This service manages the compilation and saving of project scripts, allowing scripts to be built automatically upon saving without needing the main code editor interface.

## Look here to
- trigger a sequential build of all project scripts for a given project ID
- execute a build specifically for a project that currently has no compiled scripts
- understand the dependencies between `ScriptFile` content and `CompiledVisualScript` data during compilation
- check if visual scripting compilation results in a conflict with existing code scripts
- determine how debug scripts are generated during the build process

## Not here
- The definition of `ScriptFile` or `CompiledVisualScript` structures (see `asset-code.service.ts` and `browser-compiler.service.ts`).
- The logic for reading existing scripts or compiled visual scripts (handled by `AssetCodeService` and `VisualScriptFilesService`).
- The specific configuration options for the bundler (handled by `BrowserCompilerService`).

## How it works
### Building a project sequentially
1. Call `build(projectId)`: This queues the build request onto the `this.last` promise chain.
2. The promise chain executes `this.run(projectId)` when the previous build finishes.
3. `this.run(projectId)` reads current scripts via `this.code.readScripts(projectId)` and visual scripts via `this.visualScripts.readCompiledScripts(projectId)`.
4. `this.run` calls `this.compile(projectId, scripts, vscripts)` to perform the compilation.
5. If compilation succeeds (`problem` is null) and the active project matches `projectId`, `this.editorState.scriptBuilds.update` is called.
6. The result (`problem`) is returned.

### Building missing scripts
1. Call `buildMissing(projectId)`: This immediately reads scripts via `this.code.readScripts(projectId)` and visual scripts via `this.visualScripts.readCompiledScripts(projectId)` using `Promise.all`.
2. If scripts or vscripts exist, `this.compile(projectId, scripts, vscripts)` is called.
3. If `problem` exists, it is logged to the console via `console.error`.
4. Returns `true` if scripts existed and compiled successfully, otherwise returns `false`.

### Compilation flow
1. `this.compile` first maps all `ScriptFile` contents into a `Map` keyed by path.
2. It iterates through `vscripts`:
    - If a visual script has `code === null`, it immediately returns a compilation problem.
    - If a visual script path already exists in the `files` map (from code scripts), it returns a conflict problem.
    - Otherwise, the visual script code is added to the `files` map.
3. It checks `this.editorSettings.settings.visualScripting?.emitDebugScripts` to determine if debug scripts should be emitted.
4. It calls `this.compiler.bundle(files, ENTRY_SCRIPT, debug ? { sourcemap: 'inline' } : {})`.
5. If `code` is null or `errors.length > 0`, the first error is returned as a `BundleProblem`.
6. If successful, `this.code.publishBundle(projectId, code)` saves the result.
7. If debug is enabled, `this.visualScripts.syncDebugScripts(projectId, vscripts, true)` is called.
8. Returns `null` on success.

## Changing it
### Modifying the build queue behavior
1. Change the logic within `build(projectId)` to alter how `this.last` is updated (e.g., to allow concurrent builds).
2. Update the logic in `build(projectId)` to ensure the return value correctly reflects the new queuing behavior.

### Changing the condition for updating build count
1. Modify the conditional check inside `run(projectId)`: `if (!problem && this.editorState.activeProject()?.id === projectId)`.
2. Ensure that any change to the condition is reflected in the expected behavior documented in `editor/core/editor-state.service.md` if the state update logic is tied to external state.

## Contracts & pitfalls
- The `build` method guarantees that builds run sequentially; an older request will never overwrite a newer one.
- `buildMissing` does not trigger the editor to load the compiled scripts; the caller must handle loading.
- Compilation fails immediately upon finding the first error in the visual script iteration or the first error from the bundler.
- The `this.last` promise chain must be correctly managed to prevent race conditions when multiple `build` calls are made concurrently.

## Configuration
No configuration.
