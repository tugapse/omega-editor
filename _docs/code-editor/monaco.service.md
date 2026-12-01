## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| MonacoService | [src/code-editor/monaco.service.ts](/src/code-editor/monaco.service.ts) |

This component serves as the primary service layer for integrating the Monaco Code Editor into the application. Its main responsibility is managing the lifecycle of the editor instance, handling initialization, theme configuration, and providing specialized language support for GLSL shaders. It abstracts the complex setup required by Monaco, allowing other parts of the application to interact with the editor via a clean API.

Architecturally, `MonacoService` functions as a dedicated UI/Editor Controller. It manages the editor instance (`this.editorInstance`) and handles asynchronous loading of the Monaco library. It also provides utilities for managing file models, setting custom language features (like preprocessor directives and built-in GLSL functions), and monitoring code diagnostics (markers) for error reporting.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `loadDependencies(onReady: () => void)` | Function | Asynchronously loads the Monaco editor dependencies from the specified asset path and calls `onReady` upon successful initialization. |
| `createEditor(container: HTMLElement, onSave: () => void, onMarkerChange: (errors: number, warnings: number) => void): any` | Function | Initializes and returns a configured Monaco editor instance bound to the provided DOM container, setting up save and marker change listeners. |
| `setModel(model: any)` | Function | Sets the underlying model of the active editor instance to a provided model object. |
| `getModelValue(): string` | Function | Retrieves the current text content from the active editor model. |
| `clearAllModelMarkers(source: string)` | Function | Removes all diagnostic markers from the model associated with the given source identifier. |
| `setModelMarkers(source: string, errorMarkers: any[])` | Function | Applies a set of diagnostic markers (errors/warnings) to the model associated with the given source identifier. |
| `createOrGetModel(path: string, content: string, language: string): any` | Function | Creates a new Monaco model or retrieves an existing one based on the file path, automatically mapping file extensions to appropriate language IDs (e.g., `.frag` to `glsl`). |
| `updateIntelliSenseDefinitions(filePath: string, declarationContent: string): void` | Function | Adds an external library definition to the TypeScript compiler options for enhanced IntelliSense within the editor. |
| `setMarkersFor(path: string, source: string, markers: any[])` | Function | Sets markers directly on a model identified by its file path. |
| `disposeModel(path: string)` | Function | Disposes of the Monaco model associated with the given file path, if it is currently open. |
| `typeErrors(paths: string[]): Promise<{ path: string; line: number; column: number; text: string }[]>` | Function | Asynchronously queries the TypeScript worker to retrieve syntactic and semantic errors for a list of specified file paths. |
| `isEditorReady(): boolean` | Function | Checks if the Monaco editor instance has been successfully initialized. |
| `disposeEditor(): void` | Function | Cleans up all registered extra libraries and disposes of the main editor instance. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service manages editor initialization by first checking for the global `monaco` object. If absent, it dynamically injects a script tag to load `loader.js` and then uses `require` to load `editor.main`. It configures the editor with a custom theme derived from CSS variables on the container element. Language features are registered by providing a custom Monarch tokenizer for GLSL and implementing a completion provider that differentiates between custom preprocessor directives (using `SHADER_FUNCTIONS`) and standard GLSL built-in functions (using `NATIVE_GLSL_BUILTINS`).
- **Side Effects:** Interacts heavily with the global `window` object to load external scripts and access the `monaco` object. It mutates external state by creating and managing the `editorInstance` and `extraLibs` map. It also reads CSS properties from the provided container element.
- **Error Handling:** The `loadDependencies` method uses callbacks (`onload`) to handle the asynchronous loading process. The `typeErrors` method handles potential missing models by filtering URIs before querying the TypeScript worker.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** None explicitly imported from the manifest. The service relies on the global `window.monaco` object after loading.