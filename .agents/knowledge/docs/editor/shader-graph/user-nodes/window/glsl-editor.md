# GlslEditor (`src/editor/shader-graph/user-nodes/window/glsl-editor.ts`)

This component renders a Monaco editor instance specifically for editing GLSL shader code, managing content changes and displaying associated errors.

## Look here to
- How to trigger a save event from the GLSL editor component?
- Where is the Monaco editor instance initialized and disposed of?
- How are GLSL errors from `GlslError` objects displayed within the editor?
- What inputs must be provided to initialize the `GlslEditor` component?

## Not here
- The definition of `GlslError`: found in `../user-node-check`.
- The implementation of Monaco editor loading and creation: handled by `MonacoService` ([code-editor/monaco.service.md](/code-editor/monaco.service.md)).

## How it works
### Initialization and Setup
1. The component initializes by injecting `MonacoService` and `NgZone`.
2. An `effect` runs immediately upon construction, calling `this.mark(this.errors())` to apply initial error markers.
3. In `ngAfterViewInit`, `this.monaco.loadDependencies` is called.
4. Upon dependency load, `this.monaco.createScriptEditor` creates the editor instance, setting up a callback to emit via `this.save.emit()` when the user saves.
5. `this.monaco.createOrGetModel` creates or retrieves the model using the provided `path` and initial `text`, specifying 'frag' as the language.
6. The model is set to the editor, and `this.model.onDidChangeContent` is subscribed to, which emits the new text via `this.changed.emit()` within `NgZone`.
7. Finally, `this.mark(this.errors())` is called again to apply initial error markers after the model is ready.

### Cleanup
1. In `ngOnDestroy`, the component sets `this.destroyed = true`.
2. If `this.editor` exists, `this.monaco.disposeScriptEditor(this.editor)` is called.
3. `this.model?.dispose()` is called to clean up the model.

## Changing it
### Modifying the editor's language type
1. Change the string passed to `this.monaco.createOrGetModel` from `'frag'` to the desired shader type.
2. Ensure any downstream logic consuming the `changed` output is aware of the new shader type if it relies on it.

### Changing the save mechanism
1. Modify the callback passed to `this.monaco.createScriptEditor` to change the emitted event from `this.zone.run(() => this.save.emit())` to a different action or service call.

## Contracts & pitfalls
- The component relies on `MonacoService` to successfully load dependencies before initialization proceeds in `ngAfterViewInit`.
- The `this.path()` input must be a valid string path for Monaco to correctly manage the model.
- The `this.errors()` input must contain `GlslError` objects where `e.line` is greater than 0 and less than or equal to the line count of the model, otherwise, markers might fail or be ignored.
- The `this.changed` output emits the raw string value of the model content upon any change.

## Configuration
No configuration.
