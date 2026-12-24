# MonacoService (`src/code-editor/monaco.service.ts`)

This service manages the entire lifecycle of the Monaco Editor instance, handling initialization, theme application, language feature registration (including GLSL), and providing methods to interact with the editor's content and diagnostics.

## Look here to
- How do I load the Monaco Editor dependencies if they aren't present yet?
- Where can I find the static definitions for GLSL built-in functions and preprocessor directives?
- How do I create a new editor instance for the main code workspace versus a script window?
- What is the mechanism for automatically updating the editor's theme when the page class changes?
- How can I programmatically set or clear diagnostic markers (errors/warnings) for a specific file?
- How do I retrieve the current text content from the active editor?

## Not here
- The core application bootstrapping logic: handled in [main.md](/main.md).
- The definition of the application URL utility: found in [app/app-url.md](/app/app-url.md).
- The logic for managing the main editor instance lifecycle: related to [editor/editor.md](/editor/editor.md).
- The internationalization (i18n) translation functions: provided by [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Loading Monaco Dependencies
1. Check if `(window as any).monaco` exists. If so, execute `onReady()` immediately.
2. If not present, create a script element pointing to `AppUrl.to('assets/monaco/vs/loader.js')` and append it to `document.body`.
3. In the `onload` handler of the script:
    a. Configure `(window as any).require` paths to include `assets/monaco/vs`.
    b. Run within `ngZone.run()`: Call `(window as any).require(['vs/editor/editor.main'], () => onReady())` to load the editor core.

### Creating a Code Editor
1. Call `newEditor` with the container, save callback, and marker change callback.
2. If `this.glslRegistered` is false, call `registerGlslLanguageFeatures(monaco)` and `registerInspectorAttributeSnippets(monaco)`, then set `this.glslRegistered = true`.
3. Configure TypeScript compiler options using `monaco.languages.typescript.typescriptDefaults.setCompilerOptions` (setting `target: ESNext`, `strict: true`, etc.).
4. Set eager model sync: `monaco.languages.typescript.typescriptDefaults.setEagerModelSync(true)`.
5. Apply theme using `applyTheme(monaco)` and start theme watching using `followTheme(monaco)`.
6. Create the editor instance using `monaco.editor.create` with provided options.
7. Attach a command listener for Ctrl+S to trigger `onSave()`.
8. Attach an `onDidChangeMarkers` listener to call `onMarkerChange(errors, warnings)` based on marker severity.

### Creating a Script Editor
1. Call `newEditor` with the container, save callback, and marker change callback, passing `{ minimap: false }` as options.

### Model Management Flow
1. To get or create a model: Call `createOrGetModel(path, content, language)`.
2. If the model doesn't exist, determine the language ID (defaulting to `glsl` for `.frag`/`.vert` or `typescript` if no hint).
3. Create the model using `monaco.editor.createModel` and return it.
4. If the language is 'typescript' or 'javascript', call `revalidateScripts()` to ensure imports are resolved in the worker.
5. To dispose a model: Call `disposeModel(path)`, which disposes the model and triggers `revalidateScripts()`.

## Changing it
### Adding a new GLSL Built-in Function
1. Add a new entry object to the static array `MonacoService.NATIVE_GLSL_BUILTINS`, including `label`, `insert`, `detail`, and `desc` (using `tr('glsl.new_desc')`).
2. Ensure the corresponding translation key exists in the i18n definitions.
3. No other files need modification as the completion provider iterates over this static array.

### Implementing a new Preprocessor Directive
1. Add a new key-value pair to the static object `MonacoService.SHADER_FUNCTIONS` (e.g., `'@NEW_FUNC': 'ShaderSources.frag.new_func'`).
2. Update the logic inside `provideCompletionItems` (Path A) if custom behavior is needed beyond just linking the file URI.

### Changing TypeScript Compilation Options
1. Modify the configuration object passed to `monaco.languages.typescript.typescriptDefaults.setCompilerOptions` inside `newEditor`.
2. If changing options affects script resolution, ensure `revalidateScripts()` is called after model creation or modification.

## Contracts & pitfalls
- The service relies on `(window as any).monaco` being available, which is guaranteed by `loadDependencies`.
- `createOrGetModel` automatically maps file extensions (`.frag`, `.vert`) to the 'glsl' language ID; this mapping is hardcoded.
- `revalidateScripts()` uses `queueMicrotask` to defer diagnostics checks, which is necessary for Monaco's internal worker synchronization.
- `retainModel` increments a counter in `this.retained`; the model is only disposed when the count reaches zero AND `this.editorInstance` is null (i.e., the main workspace is closed).
- `typeErrors` relies on `MonacoService.flattenMessage` to correctly parse complex diagnostic objects from the worker.

## Configuration
No configuration.
