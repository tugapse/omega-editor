## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| BrowserCompilerService | [src/code-editor/browser-compiler.service.ts](/src/code-editor/browser-compiler.service.ts) |

This component is responsible for bundling project scripts within a browser environment using `esbuild-wasm`. Its primary function is to take a map of script contents and a specified entry point, compile them into a single output bundle, and handle the necessary plugin logic to correctly resolve internal script imports and integrate with the game engine.

It acts as a specialized service layer within the editor's compilation pipeline. It replaces older services by leveraging `esbuild-wasm` for efficient, browser-side compilation, ensuring that the core game engine (`omega-game-engine`) is loaded globally rather than being bundled, maintaining compatibility with existing editor structures.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `BundleProblem` | Interface | Defines the structure for reporting compilation issues (errors or warnings) from esbuild. |
| `BundleResult` | Interface | Encapsulates the final compilation output, including the bundled code, and arrays of associated errors and warnings. |
| `BrowserCompilerService` | Class | Manages the loading and execution of the esbuild compiler to bundle provided scripts. |
| `bundle(files: Map<string, string>, entry: string): Promise<BundleResult>` | Method | Executes the bundling process for the given script files and entry point, returning the compilation result. |
| `engineExportNames(): string[]` | Function | Retrieves an array of export names from the global `omega-game-engine` object available on `window`. |
| `resolveScript(files: Map<string, string>, importer: string, spec: string): string | null` | Function | Resolves a module specifier (like `./x` or `../y/z`) against a given importer path, checking for `.ts`, `.js`, and `/index.ts` candidates. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `BrowserCompilerService` initializes `esbuild-wasm` lazily upon the first call to `load()`. The `bundle` method then configures `esbuild.build` with specific plugins (`scriptsPlugin` and `engineGlobalPlugin`). The `scriptsPlugin` uses `onResolve` and `onLoad` to map relative script imports from the provided `files` map, while `engineGlobalPlugin` intercepts imports of `omega-game-engine` to inject code that reads exports from the global `window` object.
- **Side Effects:** Mutates external/global state by interacting with `window` in `engineExportNames` and within `engineGlobalPlugin` to read the `omega-game-engine` object. It also performs asynchronous loading of the `esbuild-wasm` module.
- **Error Handling:** The `bundle` method catches errors thrown by `esbuild`. If the error contains an `errors` array, it processes these as compilation errors/warnings; otherwise, it re-throws the error. The `load` method uses `.catch()` to reset the `this.esbuild` promise if loading fails.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `esbuild-wasm`
- **Internal:** None