## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| BrowserCompilerService | [src/code-editor/browser-compiler.service.ts](/src/code-editor/browser-compiler.service.ts) |

This component is responsible for bundling project scripts within a web browser environment using `esbuild-wasm`. Its primary function is to take a map of script file contents and a specified entry point, compile them into a single output bundle, while respecting specific rules regarding dependencies on the core game engine.

It acts as a specialized compilation service, replacing older mechanisms. It integrates the compiled scripts with the existing global state provided by the game engine, which is assumed to be available on the `window` object (as referenced in [main.md](/main.md)). This positions it as a critical runtime utility within the editor's compilation pipeline.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `BundleProblem` | Interface | Defines the structure for reporting compilation issues (path, line, column, text). |
| `BundleResult` | Interface | Holds the final output of a compilation, including the bundled code, errors, and warnings. |
| `BrowserCompilerService` | Class | Manages the loading and execution of the esbuild-wasm compiler to bundle scripts. |
| `bundle(files: Map<string, string>, entry: string): Promise<BundleResult>` | Method | Compiles the provided script files into a bundle starting from the given entry point. |
| `engineExportNames(): string[]` | Function | Retrieves and returns an array of valid export names from the global game engine object. |
| `resolveScript(files: Map<string, string>, importer: string, spec: string): string | null` | Function | Resolves relative or absolute script specifications against the provided file map, checking for `.ts`, `.js`, and `/index.ts` candidates. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The `BrowserCompilerService` initializes and uses `esbuild-wasm` to perform bundling. The `scriptsPlugin` intercepts imports to resolve script paths against the provided file map, while `engineGlobalPlugin` intercepts imports of `omega-game-engine` to inject code that exposes the engine's global properties as module exports.
- **Side Effects:** The code interacts with the global `window` object to read engine exports via `engineExportNames()`. It also performs asynchronous loading of the `esbuild-wasm` module and its associated WASM file (`/assets/esbuild/esbuild.wasm`).
- **Error Handling:** The `bundle` method catches errors thrown by `esbuild`. If the error is an array of errors, it processes them into the `BundleResult`; otherwise, it re-throws the error.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `esbuild-wasm`
- **Internal:** None
