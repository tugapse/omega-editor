## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| BrowserCompilerService | [code-editor/browser-compiler.service.ts](/code-editor/browser-compiler.service.ts) |

This component is responsible for compiling project scripts within a browser environment using `esbuild-wasm`. It manages the loading of the large WebAssembly module on the first invocation, ensuring that the compilation engine is initialized only once. Its primary responsibility is to take script file contents and an entry point, process them through esbuild, and return the resulting bundled code along with any compilation errors or warnings.

This service acts as the core compilation layer for the editor's scripting functionality. It integrates custom plugins (`scriptsPlugin` and `engineGlobalPlugin`) to handle script resolution relative to the project structure and to correctly expose the `omega-game-engine` functionality from the global scope (`window['omega-game-engine']`) into the compiled bundle.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `BundleProblem` | Interface | Defines the structure for reporting compilation issues (path, line, column, text). |
| `BundleResult` | Interface | Contains the output of a compilation run: the resulting code string, and arrays of errors and warnings. |
| `BrowserCompilerService` | Class | Manages the lifecycle of the esbuild-wasm instance and provides the `bundle` method to execute compilation. |
| `bundle(files: Map<string, string>, entry: string): Promise<BundleResult>` | Method | Compiles the provided script files starting from the specified entry point using esbuild. |
| `engineExportNames(): string[]` | Function | Reads the global `omega-game-engine` object on `window` and returns an array of its valid, non-default export keys. |
| `resolveScript(files: Map<string, string>, importer: string, spec: string): string | null` | Function | Attempts to resolve a module specification (`spec`) against an importer path, checking for `.ts`, `.js`, and `/index.ts` extensions. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `bundle` method orchestrates the compilation process. It first ensures the `esbuild` instance is loaded via `load()`. It then configures esbuild with custom plugins: `scriptsPlugin` handles file loading and resolution based on the provided `files` map, while `engineGlobalPlugin` intercepts imports of `omega-game-engine` to inject code that pulls exports from the global `window` object. The `load()` method handles the asynchronous initialization of the WASM module.
- **Side Effects:** Mutates the global state by reading from `window['omega-game-engine']` in `engineExportNames()`. It also interacts with the browser environment by loading `esbuild.wasm` from `/assets/esbuild/esbuild.wasm`.
- **Error Handling:** The `bundle` method catches errors thrown by esbuild. If the error object contains an `errors` array, it processes these into `BundleProblem` objects; otherwise, it re-throws the error. The `load` method uses `.catch()` to reset `this.esbuild` if loading fails.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`, `esbuild-wasm`
- **Internal:** None