# ScriptBuildService (`src/code-editor/script-build.service.ts`)

This service manages the compilation and saving of project scripts, running builds asynchronously and handling both standard and visual scripts.

## Look here to
- trigger a build for a specific project ID, ensuring builds run sequentially
- determine if a project has any scripts or compiled visual scripts available
- find the logic for how visual script code is merged with standard scripts during compilation
- see how compilation errors are reported to the console during a missing build
- check the condition under which the active project's build count is incremented

## Not here
- The definition of `ScriptFile` or `CompiledVisualScript` structures (see `asset-code.service.ts` and `visual-script-files.service.ts`).
- The actual bundling logic or compiler configuration (handled by `BrowserCompilerService`).
- How the editor loads the compiled scripts after a successful build (handled by `EditorStateService`).

## How it works
### Building a project sequentially
1. Call `build(projectId)` which queues the request onto `this.last`.
2. The queued promise executes `run(projectId)`.
3. `run(projectId)` reads current scripts via `this.code.readScripts(projectId)` and visual scripts via `this.visualScripts.readCompiledScripts(projectId)` concurrently.
4. `run(projectId)` calls `compile(projectId, scripts, vscripts)`.
5. If `compile` returns no problem, and the active project matches `projectId`, `this.editorState.scriptBuilds.update` increments the count.
6. The result (a `BundleProblem` or `null`) is returned.

### Building a project with no existing scripts
1. Call `buildMissing(projectId)`.
2. Read scripts and visual scripts concurrently using `this.code.readScripts(projectId)` and `this.visualScripts.readCompiledScripts(projectId)`.
3. If scripts or vscripts exist, call `compile(projectId, scripts, vscripts)`.
4. If `compile` returns a problem, it is logged to the console via `console.error`.
5. Returns `true` if no problem occurred, `false` otherwise.

### Compiling scripts and visual scripts
1. Create a map `files` from standard `ScriptFile`s.
2. Iterate through `CompiledVisualScript`s (`vscripts`):
    a. If `vs.code` is null, return an immediate compilation error for the visual script.
    b. If `vs.path` already exists in `files`, return a conflict error.
    c. Otherwise, add the visual script code to `files`.
3. Check `this.editorSettings.settings.visualScripting?.emitDebugScripts` to determine if debug scripts should be emitted.
4. Call `this.compiler.bundle(files, ENTRY_SCRIPT, debug ? { sourcemap: 'inline' } : {})` to get `code` and `errors`.
5. If `code` is null or `errors` exist, return the first error found.
6. If successful, call `this.code.publishBundle(projectId, code)`.
7. If debug mode was active, call `this.visualScripts.syncDebugScripts(projectId, vscripts, true)`.
8. Return `null` on success.

## Changing it
### Changing the build queuing behavior
1. Modify the logic within `build(projectId)` to change how `this.last` is updated or how the promise chain is constructed.
2. Ensure any downstream consumers relying on sequential execution are aware of the change.

### Altering the conflict detection between scripts and visual scripts
1. Modify the loop within `compile` that checks `if (files.has(vs.path))`.
2. If the conflict logic changes, ensure `ScriptFile` paths and `CompiledVisualScript` paths are consistent across all related services.

## Contracts & pitfalls
- Builds are strictly sequential; an older build request will never overwrite a newer one due to the use of `this.last`.
- If `compile` returns a problem, the previously compiled version of the scripts remains active.
- Visual scripts without code (`vs.code === null`) cause an immediate failure during compilation.
- Visual scripts whose paths conflict with existing standard scripts cause an immediate failure during compilation.

## Configuration
No configuration.
