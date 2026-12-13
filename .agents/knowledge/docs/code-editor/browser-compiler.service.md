# BrowserCompilerService (`src/code-editor/browser-compiler.service.ts`)

This file is responsible for bundling project scripts into a single output using esbuild-wasm, specifically handling the integration of custom scripts and the global `omega-game-engine` object within the browser environment.

## Look here to
- How to trigger a script bundle compilation using `BrowserCompilerService.bundle`.
- Where to find the logic for loading the esbuild-wasm engine asynchronously.
- How to customize which exports from `omega-game-engine` are exposed to the bundled code via `engineExportNames`.
- How to resolve script paths (`.ts`, `.js`, `/index.ts`) relative to an importer using `resolveScript`.
- What to check for when esbuild throws an error during the build process.

## Not here
- The definition of `BundleProblem` or `BundleResult` structures.
- The actual content of the scripts being bundled; this service only processes the `Map<string, string>` provided.
- The initialization of the global `omega-game-engine` object, which must happen elsewhere (e.g., in [main.md](/main.md)).

## How it works
### Initializing the Compiler Engine
1. The `BrowserCompilerService` checks if `this.esbuild` is set.
2. If not set, `this.esbuild` is set to a Promise that imports `esbuild-wasm`.
3. The promise awaits `esbuild.initialize` using the `wasmURL` derived from [app/app-url.md](/app/app-url.md) and sets `worker: true`.
4. The promise handles errors by setting `this.esbuild = null` upon failure.

### Bundling Scripts
1. The `bundle` method first awaits `this.load()` to ensure the esbuild instance is ready.
2. It calls `esbuild.build` with configuration: `entryPoints` set to the provided `entry`, `bundle: true`, `format: 'esm'`, and specific plugins.
3. The `scriptsPlugin` is used to map script paths from the input `files` map, while `engineGlobalPlugin` injects the global engine context.
4. If successful, the output code and parsed errors/warnings are returned in a `BundleResult`.
5. If `esbuild` throws, the code checks if the error contains an array of errors; if so, it maps these to `BundleProblem` and returns them, otherwise, it re-throws the error.

### Resolving Script Imports
1. `resolveScript` takes the script map, the importer path, and the requested specifier.
2. It calculates the base directory from the importer.
3. It iterates through path segments, handling `..` to navigate up the directory structure.
4. It attempts to find a match in the `files` map for the constructed path, or its `.ts`, `.js`, or `/index.ts` variants.

## Changing it
### Changing the Target ECMAScript Version
1. Modify the `target` property within the `esbuild.build` call inside `BrowserCompilerService.bundle`.
2. Ensure any consuming code is aware of the resulting JavaScript standard.

### Including/Excluding Engine Exports
1. Modify the logic within `engineExportNames` to filter or include different keys from the `window['omega-game-engine']` object.
2. If changing the exposed names, ensure the `engineGlobalPlugin` receives the updated list when calling `bundle`.

### Modifying Script Resolution Logic
1. Adjust the path manipulation logic inside `resolveScript` to change how relative paths are calculated (e.g., changing how `..` is handled).
2. If changing the supported extensions, update the candidate array in `resolveScript` (`[path, `${path}.ts`, `${path}.js`, `${path}/index.ts`]`).

## Contracts & pitfalls
- The `omega-game-engine` object must exist on `window` before `bundle` is called, as `engineExportNames` relies on its presence.
- The `scriptsPlugin` assumes that any path not starting with `.` is an external import and will fail unless it matches `omega-game-engine`.
- `esbuild` throws an error object containing an array of errors when compilation fails; the `bundle` method must handle this specific structure to extract `BundleProblem`s correctly.
- The `resolveScript` function relies on the `files` map containing all possible script contents for resolution to succeed.

## Configuration
No configuration.
