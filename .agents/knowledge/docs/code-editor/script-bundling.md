# ScriptBundling (`src/code-editor/script-bundling.ts`)

This file manages the integration of custom script loading and engine mocking into the esbuild compilation process, defining how external scripts and the global game engine are resolved during bundling.

## Look here to
- How to configure esbuild to resolve local script imports using a provided map of file contents.
- Where to find the logic for resolving relative script paths, including checking for `.ts`, `.js`, and `index.ts`.
- How to inject the global `omega-game-engine` object into the bundle as if it were a standard module import.
- What the specific names are for the engine exports (`omega-game-engine`) and scripts (`omega-scripts`).

## Not here
- The definition of the global engine exports, which are read from `(window as any)[ENGINE_MODULE]` (see `main.md` for engine setup).
- The specific error messages used during bundling, which are localized via `scoped('code_editor.browser_compiler')` (see `i18n/i18n.md`).
- The core logic for the editor's main entry point initialization (see `main.md`).

## How it works
### Script Resolution Flow
1. The `ScriptBundling.scriptsPlugin` is initialized with a `files` Map containing all script contents.
2. When esbuild encounters an import, `build.onResolve` intercepts it.
3. If the import is the `ENGINE_MODULE`, it is skipped by the script plugin.
4. If the import is the entry point, it checks the `files` Map; if missing, it reports an error using `tr('error.missing_entry_script')`.
5. If the import is a local file (`.`), `ScriptBundling.resolve` is called to find the path by traversing the import structure and checking candidates (`path`, `path.ts`, `path.js`, `path/index.ts`).
6. If resolved, the plugin returns the path and sets the namespace to `NS_SCRIPTS`.
7. `build.onLoad` then uses the `files` Map to supply the content for any module loaded under the `NS_SCRIPTS` namespace.

### Engine Mocking Flow
1. The `ScriptBundling.enginePlugin` is initialized with `exportNames` derived from the global engine.
2. When esbuild encounters an import matching `/^omega-game-engine$/`, `build.onResolve` directs it to the `NS_ENGINE` namespace.
3. `build.onLoad` for the `NS_ENGINE` namespace executes a loader function that reads the global `window[ENGINE_MODULE]`, constructs a module content string exporting the provided `exportNames`, and returns this content.

## Changing it
### Modifying Script Resolution Logic
1. Update `ScriptBundling.resolve` if new file extensions or alternative index file patterns need to be supported.
2. Ensure the `files` Map passed to `ScriptBundling.scriptsPlugin` contains all necessary script contents.
3. If path traversal logic needs adjustment (e.g., handling different root directories), modify the path manipulation within `ScriptBundling.resolve`.

### Changing Engine Export Names
1. Update the list of names passed to `ScriptBundling.enginePlugin` when creating the plugin instance.
2. Verify that the names provided match the actual keys exported by the global object referenced by `ENGINE_MODULE` in `main.ts`.

## Contracts & pitfalls
- The `ScriptBundling.resolve` function assumes that paths provided in the `files` Map are consistent with the structure implied by the `importer` path.
- The `enginePlugin` relies on `window[ENGINE_MODULE]` existing on the global scope when the bundle runs.
- The `scriptPath` method assumes the namespace prefix is exactly `${NS_SCRIPTS}:`.
- The `engineExportNames` function filters out the 'default' export and only accepts standard identifier characters (`/^[A-Za-z_$][\w$]*$/`).

## Configuration
No configuration.
