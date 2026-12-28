# VsVariablesPanel (`src/editor/visual-script/variables/vs-variables-panel.ts`)

This component manages the UI panel for declaring, viewing, and editing script variables within the Visual Scripting editor.

## Look here to
- How to add a new script variable to the panel.
- Where to modify the type of an existing script variable.
- How to change the name or tooltip of a variable.
- Where to control the display range settings (min/max/step) for a variable.
- How to trigger a node spawn event from this panel.

## Not here
- The definition of a script variable (`ScriptVariable`, `VsDataType`, `VsValue`): defined in [../model/vs-types.md](/src/editor/visual-script/variables/vs-types.md).
- The global state management for visual scripting: managed by [VisualScriptState](/src/editor/visual-script/state/visual-script.state.md).
- Internationalization strings: accessed via `tr` from [../visual-script.i18n.md](/src/editor/visual-script/visual-script.i18n.md).

## How it works
### Initializing the Panel
1. The `VsVariablesPanel` component is initialized, injecting `VisualScriptState` and accessing internationalization strings.
2. It exposes an `output` signal, `spawn`, which emits `SpawnVariableNode` when a variable node needs to be spawned.

### Adding a Variable
1. Calling `protected add()` invokes `this.state.addVariable('number', true)` to add a new variable of type 'number' to the state.

### Updating Variable Properties
1. To rename a variable, `protected rename(id, raw)` trims the input and calls `this.state.updateVariable(id, { name })`.
2. To change the type, `protected setType(id, raw)` validates the raw string against `VARIABLE_TYPES` before calling `this.state.updateVariable(id, { type: raw })`.
3. To set optional metadata like `header` or `tooltip`, `protected setOptionalText(id, key, raw)` updates the specific field in the state.
4. To set the `space` property, `protected setSpace(id, raw)` parses the input as a finite positive number and updates the state.
5. To toggle the range, `protected toggleRange(v, enabled)` sets the range object to `{ min: 0, max: 100, step: 1 }` if enabled, or `undefined` otherwise, via `this.state.updateVariable`.
6. To modify specific range fields (`min`, `max`, `step`), `protected setRangeField(v, field, raw)` reads the input, validates it, and updates the range object in the state, handling the specific case where a non-positive step clears the step value.

## Changing it
### Changing the list of supported variable types
1. Modify the `VARIABLE_TYPES` constant array in `vs-variables-panel.ts`.
2. Ensure any new type is correctly handled by `protected sizeOf` if it requires a different dimension calculation.
3. Update the corresponding type definitions in [../model/vs-types.md](/src/editor/visual-script/variables/vs-types.md) if necessary.

### Modifying how default values are set for numeric types
1. Adjust the logic within `protected setNumber(v, index, raw)` to change how the input `raw` string is converted to a number or how the default value array is initialized using `this.asNumbers`.
2. If the dimension calculation needs changing, update `protected sizeOf(type)`.

## Contracts & pitfalls
- `protected setNumber` requires the input `raw` string to parse into a finite number; otherwise, the update is skipped.
- `protected setRangeField` assumes `v.range` exists before attempting to modify it; if it is missing, the function returns immediately.
- The `protected setRangeField` logic for `step` specifically removes the step value if the input is non-positive, which is a defined behavior.
- The `protected hasAttrs` method relies on checking for the existence of `header`, `tooltip`, `range`, `space`, `readOnly`, or `hidden` on the `ScriptVariable` object.

## Configuration
No configuration.
