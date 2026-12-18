# BrowserCompilerService (`src/code-editor/browser-compiler.service.ts`)

This service manages the loading and execution of esbuild-wasm to compile project scripts into a single browser bundle.

## Look here to
- How do I trigger a script compilation using `BrowserCompilerService`?
- Where is the logic for loading the `esbuild-wasm` instance?
- How can I pass production-specific options (like minification) to the bundler?
- What is the structure of the `BundleResult` returned after compilation?
- How are script files mapped and registered before bundling?

## Not here
- The definition of `ScriptRegistration` or `REGISTRATION_SCRIPT` is in the same file but is referenced via `ScriptBundling` ([code-editor/browser-compiler.service.ts](/code-editor/browser-compiler.service.md)).
- The specific implementation of the plugins used (`ScriptBundling.scriptsPlugin`, `ScriptBundling.enginePlugin`) is in `ScriptBundling` ([code-editor/browser-compiler.service.ts](/code-editor/browser-compiler.service.md)).
- The URL resolution logic for the WASM file is handled by `AppUrl` ([app/app-url.md](/app/app-url.md)).

## How it works
### Initializing esbuild-wasm
1. The `load()` method is called to retrieve the `esbuild` instance.
2. If `this.esbuild` is null, a Promise is created to import `esbuild-wasm`.
3. The imported module is initialized using `esbuild.initialize()`, pointing to `AppUrl.to('assets/esbuild/esbuild.wasm')` and setting `worker: true`.
4. The Promise resolves with the initialized `Esbuild` instance.

### Bundling scripts
1. The `bundle()` method is called with script `files` (a Map), an `entry` string, and optional `options`.
2. `this.load()` is called to ensure `esbuild` is ready.
3. `esbuild.build()` is executed with configuration:
    - `entryPoints` is set to `REGISTRATION_SCRIPT`.
    - `bundle: true`, `write: false`, `format: 'esm'`, `target: 'es2022'`.
    - Minification settings (`minifyWhitespace`, `minifySyntax`, `minifyIdentifiers`, `keepNames`) are conditionally set based on `options.production`.
    - Plugins are applied: `ScriptBundling.scriptsPlugin` (using `ScriptRegistration.withEntry(files, entry)`) and `ScriptBundling.enginePlugin`.
4. If successful, the `BundleResult` is constructed using the output text and mapping errors/warnings via `ScriptBundling.problem`.
5. If `esbuild` throws an error, the code checks if the error contains an array of errors; if so, it maps these to a `BundleResult` with `code: null`. Otherwise, the error is re-thrown.

## Changing it
### Adjusting production build behavior
1. Modify the `options.production` check within `bundle()` to change which minification flags are applied to `esbuild.build()`.
2. If changing minification affects how identifiers are kept, ensure that the corresponding logic in `ScriptBundling` ([code-editor/browser-compiler.service.ts](/code-editor/browser-compiler.service.md)) is consistent.

### Changing the entry point for compilation
1. Update the `entry` string passed into the `bundle()` method call.
2. Verify that the script referenced by the new entry point is correctly registered via `ScriptRegistration.withEntry(files, entry)`.

## Contracts & pitfalls
- The `bundle()` method relies on `esbuild-wasm` being successfully initialized via `load()`; failure to initialize will result in a thrown error or a null `esbuild` state.
- The `omega-game-engine` is expected to be present on `window['omega-game-engine']` outside of the bundling process.
- When `options.production` is true, `keepNames: true` is set, which is necessary for scenes to save class names correctly.
- If `esbuild` throws an error, the service attempts to parse it as an array of errors; if this structure is unexpected, the original error will propagate.

## Configuration
No configuration.
