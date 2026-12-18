# ScriptBuildService (`src/code-editor/script-build.service.ts`)

This service manages the compilation and saving of project scripts, ensuring that builds run sequentially and that the editor state is updated upon successful compilation.

## Look here to
- How to trigger a script build for a specific project ID?
- Where is the logic to handle sequential builds when multiple builds are requested?
- How to compile scripts when the project has no existing compiled scripts (e.g., from a template)?
- What is the process for publishing the compiled bundle back into the asset code service?

## Not here
- The definition or structure of a `ScriptFile` is in `src/code-editor/asset-code.service.ts`.
- The logic for reading scripts from a project is in `src/code-editor/asset-code.service.ts`.
- The mechanism for updating the active project ID is in `editor/core/editor-state.service.ts`.

## How it works
### Building sequentially
1. The `build(projectId)` method chains the requested build onto the `this.last` promise.
2. `this.last` is updated to the new build promise, and the catch handler ensures that if any build fails, the next build starts cleanly (by setting `this.last` to resolve to `null`).
3. The `run(projectId)` method is executed, which calls `this.compile` using scripts read via `this.code.readScripts(projectId)`.
4. If compilation succeeds (`!problem`) AND the active project in `this.editorState` matches `projectId`, `this.editorState.scriptBuilds.update` is called to increment the build count.
5. The `compile` method gathers all script contents into a `Map` keyed by path.
6. It calls `this.compiler.bundle(files, ENTRY_SCRIPT)` to get the compiled `code` and any `errors`.
7. If errors exist, the first error is returned; otherwise, `this.code.publishBundle(projectId, code)` saves the result, and `null` is returned.

### Building missing scripts
1. `buildMissing(projectId)` first calls `this.code.readScripts(projectId)` to fetch scripts.
2. If scripts exist, `this.compile` is called.
3. If `compile` returns a `problem`, the error is logged to the console using `SCRIPTS_DIR` and the problem details.
4. The method returns `true` if no problem occurred, `false` otherwise.

## Changing it
### Modifying the sequential build queue behavior
1. Adjust the logic within `build(projectId)` to change how `this.last` is updated or how the promise chain is handled.
2. If changing the failure handling, ensure the `catch` block in `build` correctly sets `this.last` to allow subsequent builds to proceed.

### Changing the entry point for compilation
1. Modify `run(projectId)` to use a different script reading mechanism if `this.code.readScripts(projectId)` is insufficient for the new requirement.
2. If changing the condition for updating `scriptBuilds`, modify the check: `this.editorState.activeProject()?.id === projectId` within `run`.

## Contracts & pitfalls
- Builds are strictly sequential; an older build request will never overwrite a newer one due to the `this.last` promise chaining.
- If `compile` returns an error, the previously compiled version of the scripts remains active; the error is returned, but no new bundle is published.
- The `buildMissing` flow relies on `console.error` for reporting compilation failures when no editor interaction is expected.
- The increment of `scriptBuilds` only occurs if the project being built matches the currently active project in `editorState`.

## Configuration
No configuration.
