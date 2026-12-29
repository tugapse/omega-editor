# ScriptBundling (`src/code-editor/script-bundling.ts`)

This file manages the integration of project scripts and the global game engine into a single bundle using esbuild plugins, handling module resolution and dependency mocking.

## Look here to
- How to resolve a script path when an import specifier is given?
- How to configure esbuild to load scripts from a provided map of file contents?
- What are the names used for the engine exports when mocking the global engine?
- How to translate esbuild errors into `BundleProblem` objects?
- Where is the logic for determining which functions are exported from the global engine?

## Not here
- The definition of the `Plugin` type or `Message` type (from `esbuild-wasm`).
- The specific implementation of path manipulation (handled by `ScriptPaths` in `./script-paths`).
- The global engine object itself (which is expected to be set in `main.ts` and accessed via `window`).

## How it works
### Script Resolution Flow
1. `ScriptBundling.scriptsPlugin` is called with a `files` Map.
2. Inside the plugin's `setup`, `build.onResolve` intercepts imports.
3. If the path is not `omega-game-engine`, it checks if the kind is `entry-point`. If so, it checks `files` for the path; otherwise, it reports a missing entry script error.
4. If the path starts with '.', `ScriptBundling.resolve` is called to find the fully resolved path by traversing the file structure relative to the importer.
5. If `ScriptBundling.resolve` returns a path, the resolver returns `{ path: resolved, namespace: NS_SCRIPTS }`; otherwise, it reports a script not found error.
6. `build.onLoad` intercepts requests for namespace `omega-scripts` and loads the content directly from the `files` Map, using 'js' or 'ts' loader based on the file extension.

### Engine Mocking Flow
1. `ScriptBundling.enginePlugin` is called with `exportNames`.
2. Inside the plugin's `setup`, `build.onResolve` intercepts imports matching `/^omega-game-engine$/` and resolves them to the namespace `omega-engine-global`.
3. `build.onLoad` intercepts requests for namespace `omega-engine-global`.
4. It constructs content by reading the global `window['omega-game-engine']`, logging an error if missing, and dynamically exporting each name provided in `exportNames` from the global object.

### Error Translation Flow
1. `ScriptBundling.problem` takes an `esbuild-wasm` `Message`.
2. It calls `ScriptBundling.scriptPath` to clean the file path by removing the `omega-scripts:` prefix if present.
3. It maps the message location to a `BundleProblem` structure.

## Changing it
### Modifying Script Resolution Logic
1. Modify `ScriptBundling.resolve` to change how path segments are processed (e.g., changing how `..` is handled).
2. Update the logic in `ScriptBundling.scriptsPlugin`'s `onResolve` if the conditions for entry-point or unsupported imports need adjustment.

### Changing Engine Export Names
1. Modify `ScriptBundling.engineExportNames` to change how engine exports are identified (e.g., changing the regex or filtering logic).
2. Ensure the list of names passed to `ScriptBundling.enginePlugin` reflects the new criteria.

## Contracts & pitfalls
- `ScriptBundling.resolve` assumes that paths provided in `files` are relative to the project root structure implied by `ScriptPaths`.
- The `enginePlugin` relies on `window[ENGINE_MODULE]` being present and correctly structured when the bundle runs.
- `ScriptBundling.problem` assumes that `message.location` will contain valid data or that default values (1, 0) are acceptable for missing location data.
- The `scriptPath` method assumes that any file path prefixed with `omega-scripts:` is a script managed by this bundler.

## Configuration
No configuration.
