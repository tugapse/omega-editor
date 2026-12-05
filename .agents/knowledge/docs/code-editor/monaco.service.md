## 1. Overview & Purpose
| Component | Source File |
| :--- | :--- |
| MonacoService | [src/code-editor/monaco.service.ts](/src/code-editor/monaco.service.ts) |

This component serves as a comprehensive service wrapper for integrating and managing the Monaco Code Editor within the application. Its primary responsibility is to handle the asynchronous loading of the Monaco editor library, initialize the editor instance with custom configurations, and provide methods for programmatic interaction with the editor's state, such as setting models, retrieving content, and managing diagnostic markers.

Architecturally, `MonacoService` acts as a core utility service responsible for the editor subsystem. It abstracts the complex initialization and interaction patterns of the Monaco editor, allowing other parts of the application, such as the [editor/editor.ts](/editor/editor.md) component, to interact with the editor through a clean, injectable interface. It also manages custom language features for GLSL files.

## 2. Public API & Interfaces
| Entity | Type | Description |
| :--- | :--- | :--- |
| `loadDependencies(onReady: () => void)` | Function | Initiates the loading of the Monaco editor library script and calls `onReady` upon successful initialization. |
| `createEditor(container: HTMLElement, onSave: () => void, onMarkerChange: (errors: number, warnings: number) => void): any` | Function | Creates and returns a new Monaco editor instance bound to the provided DOM container, setting up event listeners for saving and marker changes. |
| `setModel(model: any): void` | Function | Sets the content model for the currently managed editor instance. |
| `getModelValue(): string` | Function | Retrieves the current string content of the editor model. |
| `clearAllModelMarkers(source: string): void` | Function | Clears all diagnostic markers associated with a specific source within the editor. |
| `setModelMarkers(source: string, errorMarkers: any[]): void` | Function | Sets or updates the diagnostic markers (errors/warnings) for a specific source within the editor. |
| `createOrGetModel(path: string, content: string, language: string): any` | Function | Creates a new Monaco model or retrieves an existing one based on the provided file path and content. |
| `updateIntelliSenseDefinitions(filePath: string, declarationContent: string): void` | Function | Adds custom TypeScript library definitions to the editor's language service for a given file path. |
| `setMarkersFor(path: string, source: string, markers: any[]): void` | Function | Sets markers for a specific file model identified by its path. |
| `disposeModel(path: string): void` | Function | Disposes of the Monaco model associated with the given file path. |
| `typeErrors(paths: string[]): Promise<{ path: string; line: number; column: number; text: string }[]>` | Function | Asynchronously queries the TypeScript worker to retrieve syntactic and semantic errors for a list of file paths. |
| `isEditorReady(): boolean` | Function | Checks if the editor instance has been successfully initialized. |
| `disposeEditor(): void` | Function | Cleans up all managed resources, including disposing of all extra libraries and the main editor instance. |

## 3. Implementation Details & Side Effects
- **Core Logic:** The service manages the lifecycle of the Monaco editor. It uses a static map (`SHADER_FUNCTIONS`) and a static array (`NATIVE_GLSL_BUILTINS`) to provide custom completion suggestions for GLSL files. It dynamically configures the editor theme based on CSS variables read from the container element.
- **Side Effects:** The code interacts heavily with the DOM by appending a script tag to `document.body` during `loadDependencies`. It also interacts with the browser's global `window` object to access the Monaco library (`(window as any).monaco`).
- **Error Handling:** The `typeErrors` method handles potential failures during worker initialization and model retrieval by returning an empty array if no models are found. The `flattenMessage` helper function is used to gracefully handle complex diagnostic message structures.

## 4. Dependencies & Configuration
**Environment & Configuration:**
- None

**Module Dependencies:**
- **Standard/External:** `@angular/core`
- **Internal:** None
