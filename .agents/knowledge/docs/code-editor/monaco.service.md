# MonacoService (`src/code-editor/monaco.service.ts`)

This service manages the lifecycle, configuration, and features of the Monaco Editor instance within the application, including custom language support for GLSL.

## Look here to
- initialize the Monaco Editor instance in a specific container element
- register custom completion items for GLSL, including built-in functions and preprocessor directives
- load the Monaco Editor dependencies asynchronously using `loader.js`
- apply dynamic theming based on CSS variables like `--global-background-color`
- get the current content or set model markers for an open editor
- check if the editor instance has been successfully initialized

## Not here
- The core logic for saving content is handled by the callback passed to `createEditor`
- The mechanism for receiving marker updates is handled by the callback passed to `createEditor`
- The definition of the Monaco Editor instance itself is managed by this service, but its usage context is elsewhere (e.g., [editor/editor.md](/editor/editor.md)).
- The application URL resolution is handled by [app/app-url.ts](/app/app-url.md).

## How it works
### Loading Monaco Dependencies
1. Check if `(window as any).monaco` exists; if so, call `onReady()` immediately.
2. If not present, create a script element pointing to `appUrl('assets/monaco/vs/loader.js')`.
3. On `onload` of the loader script:
    a. Configure `(window as any).require` paths to include `appUrl('assets/monaco/vs')`.
    b. Run within `ngZone.run()`: call `(window as any).require(['vs/editor/editor.main'], () => { onReady(); });`

### Creating the Editor Instance
1. Call `registerGlslLanguageFeatures(monaco)` to set up custom GLSL language support.
2. Configure TypeScript compiler options for the editor defaults.
3. Determine theme colors (background, foreground, accent, selection) by reading CSS variables from the provided `container`.
4. Define and apply the `omega-dynamic-theme` using the retrieved CSS values.
5. Create the editor instance using `monaco.editor.create(container, { ... })`.
6. Attach a command binding for Ctrl+S to execute the provided `onSave()` callback.
7. Attach an `onDidChangeMarkers` listener to call `onMarkerChange(errors, warnings)` when markers change.
8. Return the created `this.editorInstance`.

### Type Checking Errors
1. Map input `paths` to `monaco.Uri` objects, filtering for models that exist.
2. Obtain the TypeScript worker using `monaco.languages.typescript.getTypeScriptWorker()`.
3. Instantiate the worker using the URIs.
4. Iterate over URIs:
    a. Get syntactic diagnostics using `worker.getSyntacticDiagnostics(uri.toString())`.
    b. Get semantic diagnostics using `worker.getSemanticDiagnostics(uri.toString())`.
    c. Filter diagnostics to only include errors (`d.category !== 1`).
    d. Map the diagnostic to a structured error object using `model.getPositionAt()` and `flattenMessage()`.

## Changing it
### Adding a new GLSL built-in function
1. Add a new entry to the `MonacoService.NATIVE_GLSL_BUILTINS` array, providing `label`, `insert`, `detail`, and `desc`.
2. Ensure the description (`desc`) correctly references the required internationalization key from `tr('glsl....')`.
3. No other files need modification as the completion provider dynamically reads this array.

### Implementing a custom preprocessor directive
1. Add a new entry to the `MonacoService.SHADER_FUNCTIONS` map, mapping a token (e.g., `@NEW_FUNC`) to the target file URI (e.g., `ShaderSources.frag.new_func`).
2. Update the logic within `provideCompletionItems` to handle the new token if necessary, although the current structure suggests it will be picked up automatically if the token matches the pattern.

## Contracts & pitfalls
- The service relies on `(window as any).monaco` being available globally after `loader.js` loads.
- The theme colors are derived from CSS variables (`--global-background-color`, etc.); if these variables are missing, hardcoded fallbacks are used.
- The `createEditor` method requires callbacks for `onSave` and `onMarkerChange` to function correctly.
- `typeErrors` relies on the TypeScript worker being correctly initialized and accessible via `monaco.languages.typescript.getTypeScriptWorker()`.
- The `flattenMessage` utility assumes diagnostic messages might be nested objects containing a `next` array.

## Configuration
No configuration.
