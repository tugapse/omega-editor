# AutoImportProvider (`src/code-editor/auto-import/auto-import-provider.ts`)

This file registers the completion item provider for TypeScript in Monaco Editor, enabling automatic suggestions and import modifications based on a background worker.

## Look here to
- How to register the auto-import functionality with a Monaco editor instance.
- Where to find the URL for the `auto-import-worker.js` script.
- How to customize the completion item suggestions or the resolution of an item.
- What determines the kind of completion item (e.g., class, function).

## Not here
- The definition of what constitutes an importable name or its source: defined in `./importable-name`.
- The actual logic for finding importable names or generating import details: handled by the worker loaded via `autoImportWorkerUrl()` and the `AutoImportWorker` interface.
- The definition of `AppUrl`: located in [app/app-url.md](/app/app-url.md).

## How it works
### Registering Completion Items
1. `registerAutoImport(monaco)` is called to register a completion item provider for 'typescript' in Monaco.
2. `provideCompletionItems` is executed when suggestions are needed:
    a. It retrieves the word at the given `position` in the model.
    b. It calls `workerFor(monaco, model)` to get the TypeScript worker for the file URI.
    c. It calls `w.importableNames(model.uri.toString(), offset)` to fetch potential names.
    d. It filters these names using `isOffered` and maps them to completion item suggestions, using `sortText` for ordering.
3. `resolveCompletionItem` is executed when a user selects a suggestion:
    a. It retrieves the necessary context (`model`, `offset`, `entry`) from the item.
    b. It determines the formatting options (`format`) based on `model.getOptions()`.
    c. It calls `w.importOf(model.uri.toString(), offset, entry, format)` to get detailed import information.
    d. If successful, it returns the item augmented with `detail` (signature), `documentation`, and `additionalTextEdits` (the required code changes).

### Getting the Worker Instance
1. `workerFor(monaco, model)` is called to obtain the necessary `AutoImportWorker` instance.
2. It calls `monaco.languages.typescript.getTypeScriptWorker()` and then invokes that worker with `model.uri`.

## Changing it
### Modifying the Worker URL
1. Update `autoImportWorkerUrl()` if the location of `auto-import-worker.js` changes. This relies on `AppUrl.to()` from [app/app-url.md](/app/app-url.md).

### Changing Completion Item Logic
1. Modify the filtering or mapping logic within `provideCompletionItems` to alter which names are suggested or how they are presented.

## Contracts & pitfalls
- The completion provider relies on the Monaco model not being disposed (`model.isDisposed()`) during asynchronous operations.
- The `resolveCompletionItem` relies on the worker returning a valid `ImportDetails` object to populate `detail`, `documentation`, and `additionalTextEdits`.
- The `additionalTextEdits` calculation relies on `model.getPositionAt()` correctly mapping the span coordinates from the worker to editor positions.

## Configuration
No configuration.
