# MonacoService (`src/code-editor/monaco.service.ts`)

This service manages the lifecycle, configuration, and interaction with the Monaco Editor instance, providing features for code editing, language feature registration (GLSL), and TypeScript diagnostics.

## Look here to
- How do I initialize the Monaco Editor instance for the main code workspace?
- Where is the logic for registering custom GLSL language features and built-ins?
- How can I retrieve the current text content from the active editor model?
- What is the process for asynchronously checking TypeScript errors across multiple files?
- How do I dynamically add custom type definitions (extra libraries) for IntelliSense?
- How should I manage the lifecycle (creation/disposal) of script-specific editor windows?

## Not here
- The main application entry point or overall routing logic ([main.md](/main.md)).
- The core editor component logic ([editor/editor.md](/editor/editor.md)).
- The mechanism for resolving application URLs ([app/app-url.md](/app/app-url.md)).
- Internationalization string access ([i18n/i18n.md](/i18n/i18n.md)).

## How it works
### Loading Monaco Dependencies
1. Check if `(window as any).monaco` exists. If so, execute `onReady()`.
2. If not present, create a `<script>` element pointing to `AppUrl.to('assets/monaco/vs/loader.js')` and append it to `document.body`.
3. On script load, configure `(window as any).require` paths to include `assets/monaco/vs`.
4. Within `ngZone.run()`, call `(window as any).require(['vs/editor/editor.main'], () => onReady())` to load the editor core.

### Creating the Main Editor
1. Call `newEditor()` with the container, `onSave`, and `onMarkerChange` callbacks, passing `{ minimap: true }`.
2. Inside `newEditor()`, check `glslRegistered` and call `registerGlslLanguageFeatures(monaco)` if necessary.
3. Configure TypeScript compiler options using `monaco.languages.typescript.typescriptDefaults.setCompilerOptions()` with specific settings (e.g., `target: ESNext`, `strict: true`).
4. Define a custom theme named `omega-dynamic-theme` based on computed CSS variables from the container.
5. Create the editor instance using `monaco.editor.create(container, { theme: 'omega-dynamic-theme', ... })`.
6. Attach the save command (`CtrlCmd | KeyS`) to trigger `onSave()`.
7. Attach an `onDidChangeMarkers` listener to call `onMarkerChange(errors, warnings)` based on the model's markers.

### Creating a Script Editor
1. Call `newEditor()` with the container, `onSave`, and `onMarkerChange` callbacks, passing `{ minimap: false }`.

### Model Lifecycle Management (Retaining/Releasing)
1. Call `retainModel(path, content)`: Increment the count in `retained` map and call `createOrGetModel(path, content, 'typescript')`.
2. Call `releaseModel(path)`: Decrement the count in `retained` map. If the count reaches zero and `this.editorInstance` is null, call `disposeModel(path)`.
3. Call `disposeModel(path)`: Check if the path is in `retained`. If not, get the model, call `model.dispose()`, and call `revalidateScripts()`.

## Changing it
### Implementing a new GLSL Built-in Function
1. Add a new entry object to `MonacoService.NATIVE_GLSL_BUILTINS` containing the function's `label`, `insert`, `detail`, and translated `desc`.
2. Update the `provideCompletionItems` logic within `registerGlslLanguageFeatures` if the new function requires specific completion behavior beyond the default mathematical function path.

### Adding a new Preprocessor Directive
1. Define the new directive and its target file path in `MonacoService.SHADER_FUNCTIONS`.
2. Update the logic inside `provideCompletionItems` within `registerGlslLanguageFeatures` to include the new directive in the suggestions map for Path A.

### Modifying Editor Theme Appearance
1. Update the CSS variable names read in `newEditor` (e.g., change `--global-background-color` to a new variable name).
2. Update the fallback color values in `newEditor` if the new variable is not present.
3. Adjust the color definitions within the `omega-dynamic-theme` object in `newEditor`.

## Contracts & pitfalls
- The `retained` map tracks script models; if `releaseModel` is called when the count is zero, `disposeModel` is called only if `this.editorInstance` is null (i.e., the main workspace editor is not active).
- `revalidateScripts()` uses `queueMicrotask` to ensure diagnostics are checked after model changes, preventing race conditions with Monaco's internal state.
- The `createOrGetModel` function automatically maps file extensions (`.frag`, `.vert`) to the `'glsl'` language ID, which must be respected by callers.
- The `typeErrors` method relies on the existence of the TypeScript worker obtained via `monaco.languages.typescript.getTypeScriptWorker()`.
- The custom theme relies on specific CSS variables (`--global-background-color`, etc.) being present on the container element or falling back to hardcoded values.

## Configuration
No configuration.
