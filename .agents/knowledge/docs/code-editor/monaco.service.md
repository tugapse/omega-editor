# MonacoService (`src/code-editor/monaco.service.ts`)

This service manages the lifecycle, configuration, and interaction with the Monaco Editor instance, providing features for code editing, language features (like GLSL), and TypeScript diagnostics.

## Look here to
- How do I initialize the Monaco Editor instance for the main code workspace?
- Where can I find the GLSL built-in function snippets and preprocessor directives?
- How do I check for TypeScript errors across multiple files asynchronously?
- What is the correct way to load Monaco dependencies if they aren't present?
- How do I apply custom IntelliSense definitions for a specific file path?
- How should I manage the lifecycle (creation/disposal) of script-specific editors?

## Not here
- The main application entry point or routing logic ([app/app.md](/app/app.md)).
- The core UI component that consumes the editor instance ([editor/editor.md](/editor/editor.md)).
- The mechanism for internationalization lookups ([i18n/i18n.md](/i18n/i18n.md)).

## How it works
### Loading Monaco Dependencies
1. `loadDependencies` checks if `(window as any).monaco` exists; if so, it calls `onReady` immediately.
2. If not present, it creates a `<script>` tag pointing to `AppUrl.to('assets/monaco/vs/loader.js')` and appends it to `document.body`.
3. On load, it configures `(window as any).require` paths to include `assets/monaco/vs`.
4. It then calls `(window as any).require(['vs/editor/editor.main'], ...)` within `ngZone.run` to load the editor, executing `onReady` upon success.

### Creating the Main Editor
1. `createEditor` calls `newEditor` with `minimap: true`.
2. `newEditor` checks `glslRegistered`; if false, it calls `registerGlslLanguageFeatures`, `registerInspectorAttributeSnippets`, and `registerAutoImport`.
3. It configures `monaco.languages.typescript.typescriptDefaults` with specific compiler options (e.g., `target: ESNext`, `strict: true`).
4. It applies the theme using `applyTheme` and sets up theme watching via `followTheme`.
5. It creates the editor using `monaco.editor.create` with the provided options.
6. It attaches a command listener for Ctrl+S, calling `onSave`.
7. It sets up a `onDidChangeMarkers` listener to calculate and call `onMarkerChange` based on editor markers.

### Creating a Script Editor
1. `createScriptEditor` calls `newEditor` with `minimap: false`.
2. This follows the same initialization path as `createEditor`, but is intended for isolated script windows.

### Model Management (Retaining/Releasing)
1. `retainModel` increments a counter in `retained` for the given path and calls `createOrGetModel` to ensure the model exists.
2. `releaseModel` decrements the counter; if the count reaches zero and no main editor is active, it calls `disposeModel`.
3. `disposeModel` disposes the model and triggers `revalidateScripts`.

### TypeScript Diagnostics Retrieval
1. `typeErrors` maps input paths to `monaco.Uri` objects, filtering for models that exist.
2. It fetches the TypeScript worker using `monaco.languages.typescript.getTypeScriptWorker()`.
3. It runs both `getSyntacticDiagnostics` and `getSemanticDiagnostics` on the worker for each URI.
4. It filters diagnostics to only include those where `d.category !== 1` (Error) and maps them to the required output structure.

## Changing it
### Modifying GLSL Preprocessor Directives
1. Update `MonacoService.SHADER_FUNCTIONS` static map with new directives and their target file paths.
2. If the directive requires a new completion suggestion, update the logic within `registerGlslLanguageFeatures`'s `provideCompletionItems` (Path A).

### Changing TypeScript Compiler Options
1. Modify the compiler options object passed to `monaco.languages.typescript.typescriptDefaults.setCompilerOptions` inside `newEditor` to alter how TypeScript is interpreted (e.g., changing `target` or `strict`).

### Implementing a New Custom Language Feature
1. Register a new language ID in `registerGlslLanguageFeatures` if it's not already present.
2. Define new keywords in the `keywords` array of the MonarchTokensProvider.
3. Define a new tokenizer rule in the `tokenizer` object if the syntax requires custom parsing.
4. If the feature requires completion, update `provideCompletionItems` to include the new suggestions.

## Contracts & pitfalls
- The `editorInstance` is nullified upon calling `disposeEditor()`, which stops all editor-related operations until a new editor is created.
- `retained` map controls script model lifecycle; if `releaseModel` is called when the count is 0, `disposeModel` is only called if `this.editorInstance` is null.
- `createOrGetModel` automatically maps file extensions (`.frag`, `.vert`) to the `'glsl'` language ID, overriding explicit language hints if the extension matches.
- `typeErrors` relies on the TypeScript worker being successfully retrieved and initialized for all provided URIs.
- `applyTheme` relies on `window.getComputedStyle(document.body)` to correctly read CSS variables defined on the body element.

## Configuration
No configuration.
