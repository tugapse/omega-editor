## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| MonacoService | [src/code-editor/monaco.service.ts](/src/code-editor/monaco.service.ts) |

This component serves as the primary interface for integrating and managing the Monaco Code Editor within the application. Its core responsibility is to handle the asynchronous loading of the Monaco editor library, initialize the editor instance, and configure it with language-specific features, such as custom GLSL syntax highlighting and intelligent code completion.

It acts as a dedicated service layer responsible for the lifecycle management of the editor instance. It abstracts away the complexities of Monaco initialization, allowing other parts of the application to interact with the editor via methods like `createEditor`, `setModel`, and `getModelValue`, while also managing external dependencies like custom language definitions.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `loadDependencies(onReady: () => void)` | Function | Loads the Monaco editor dependencies asynchronously by injecting a script tag and waiting for the `require` function to be available. |
| `createEditor(container: HTMLElement, onSave: () => void, onMarkerChange: (errors: number, warnings: number) => void): any` | Function | Creates and returns a configured Monaco editor instance bound to the provided HTML container, setting up event listeners for saving and marker changes. |
| `setModel(model: any): void` | Function | Sets the content model of the currently active editor instance. |
| `getModelValue(): string` | Function | Retrieves the current text content from the editor model. |
| `clearAllModelMarkers(source: string): void` | Function | Clears all diagnostic markers (errors/warnings) from a specified model source. |
| `setModelMarkers(source: string, errorMarkers: any[]): void` | Function | Sets or updates the diagnostic markers for a specific model source. |
| `createOrGetModel(path: string, content: string, language: string): any` | Function | Creates a new Monaco model or retrieves an existing one based on the provided file path and content. |
| `updateIntelliSenseDefinitions(filePath: string, declarationContent: string): void` | Function | Adds an external library definition to TypeScript defaults, allowing the editor to understand custom types from a given file path. |
| `setMarkersFor(path: string, source: string, markers: any[]): void` | Function | Sets markers directly on a model identified by its file path. |
| `disposeModel(path: string): void` | Function | Disposes of the Monaco model associated with the given file path. |
| `typeErrors(paths: string[]): Promise<{ path: string; line: number; column: number; text: string }[]>` | Function | Asynchronously queries the TypeScript worker to retrieve syntactic and semantic errors for a list of file paths. |
| `isEditorReady(): boolean` | Function | Checks if the editor instance has been successfully initialized. |
| `disposeEditor(): void` | Function | Cleans up all registered extra libraries and disposes of the main editor instance. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service manages state via `editorInstance` and `extraLibs`. It implements complex logic for language feature registration (`registerGlslLanguageFeatures`), which dynamically registers a custom 'glsl' language definition with Monarch tokens and provides completion items that differentiate between preprocessor macros (using `SHADER_FUNCTIONS`) and native GLSL built-ins (using `NATIVE_GLSL_BUILTINS`). It also handles asynchronous loading of the external Monaco library.
- **Side Effects:** Interacts heavily with the global `window` object to load external scripts (`loader.js`) and utilizes DOM manipulation (`document.createElement('script')`). It mutates global state by initializing and managing the `monaco.editor` instance.
- **Error Handling:** The `typeErrors` method handles potential asynchronous failures by wrapping worker calls and filtering diagnostics based on `ts.DiagnosticCategory.Error` (category 1). Fallbacks are implemented in `createOrGetModel` to assign default language types if the provided language is ambiguous.

## 4. Dependencies & Configuration
**Environment & Configuration:**
No environment variables or external configurations required.

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** None found in the MANIFEST.