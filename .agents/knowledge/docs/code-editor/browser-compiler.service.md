# BrowserCompilerService (`src/code-editor/browser-compiler.service.ts`)

This service manages the loading and execution of `esbuild-wasm` to compile project scripts into a single browser bundle.

## Look here to
- How to trigger a script compilation using `bundle`?
- Where is the `esbuild-wasm` instance initialized and loaded?
- What are the options for controlling minification and sourcemaps during bundling?
- How are script registrations handled during the bundling process?

## Not here
- The definition of `BundleProblem` or `BundleResult` structures (they are interfaces defined here).
- The implementation details of script registration logic (`ScriptRegistration` or `ScriptBundling`).
- The specific URL resolution for assets (`AppUrl` in [app/app-url.md](/app/app-url.md)).

## How it works
### Initializing esbuild-wasm
1. Check if `this.esbuild` is null.
2. If null, initiate loading by calling `import('esbuild-wasm')`.
3. Inside the promise chain, initialize the loaded esbuild instance using `esbuild.initialize` with the WASM URL from `AppUrl.to('assets/esbuild/esbuild.wasm')` and setting `worker: true`.
4. Store the resulting instance in `this.esbuild`.

### Bundling scripts
1. Call `this.load()` to ensure the `esbuild` instance is ready.
2. Call `esbuild.build` with configuration:
    - `entryPoints` is set to `REGISTRATION_SCRIPT`.
    - `bundle` is true, `write` is false, and `format` is 'esm'.
    - `minifySyntax` and `minifyIdentifiers` are set based on the `production` flag in options.
    - Plugins are applied: `ScriptBundling.scriptsPlugin` (using `ScriptRegistration.withEntry(files, entry)`) and `ScriptBundling.enginePlugin`.
3. If successful, return a `BundleResult` containing the output code and mapped errors/warnings.
4. If `esbuild` throws, check if the error contains an array of errors; if so, return a `BundleResult` populated with those errors/warnings; otherwise, re-throw the error.

## Changing it
### Changing the target ECMAScript version
1. Modify the `target` property within the `esbuild.build` call in `bundle`.
2. Ensure any downstream consumers are aware of the new target compatibility.

### Altering minification behavior
1. Adjust the logic within `bundle` that sets `minifyWhitespace`, `minifySyntax`, and `minifyIdentifiers` based on the `options.production` flag.
2. If changing behavior, verify that `keepNames` is correctly set alongside `minifyIdentifiers` when `production` is true.

## Contracts & pitfalls
- The `esbuild-wasm` instance is loaded lazily and cached in `this.esbuild`. If loading fails, `this.esbuild` is reset to null, allowing a retry.
- The `bundle` method assumes that `REGISTRATION_SCRIPT` is the correct entry point for the build.
- The `bundle` method relies on `ScriptBundling.scriptsPlugin` correctly consuming the `files` Map and `entry` string via `ScriptRegistration.withEntry`.
- The WASM initialization relies on `AppUrl.to('assets/esbuild/esbuild.wasm')` being correct for the deployment environment.

## Configuration
No configuration.
