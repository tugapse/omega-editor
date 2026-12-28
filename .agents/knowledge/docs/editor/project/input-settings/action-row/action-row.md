# ActionRow (`src/editor/project/input-settings/action-row/action-row.ts`)

This component renders a single row representing an action within the project's input settings, managing its display, state modifications, and code generation for scripting.

## Look here to
- How to modify the display logic for an action based on its `InputActionDefinition` type.
- Where to implement logic to rename the action associated with a specific map and index.
- How to trigger the addition or removal of input bindings for an action row.
- How to change the scriptable code snippet generated for an action's name or input type.
- Where to handle the copy-to-clipboard functionality for the action's code representation.

## Not here
- The definition of input bindings: found in [runtime/input-settings.md](/runtime/input-settings.md).
- The state management logic for all input settings: handled by [editor/project/input-settings/input-settings-state/input-settings-state.md](/editor/project/input-settings/input-settings-state/input-settings-state.md).
- The mechanism for showing user notifications: provided by [editor/shell/toast/toast.service.md](/editor/shell/toast/toast.service.md).

## How it works
### Rendering the Action Row
1. The component receives `map`, `index`, and `action` via inputs.
2. It computes `bindings` from `action().bindings` and `choices` from `BINDING_CHOICES[this.action().type]`.
3. It determines if the action is currently active by calling `this.monitor.does(this.action())` to set the `active` state.
4. It generates the scriptable code string via `this.code()` based on `this.action().type`.
### Modifying Action State
1. To rename the action, `rename(event)` is called, which uses `this.state.set()` with `InputEdits.renameAction` to update the state.
2. To remove the action, `remove()` calls `this.state.set()` with `InputEdits.removeAction`.
3. To add a binding, `add(binding)` calls `this.state.set()` with `InputEdits.addBinding`.
4. To set a specific binding, `setBinding(at, binding)` calls `this.state.set()` with `InputEdits.setBinding`.
5. To remove a binding, `removeBinding(at)` calls `this.state.set()` with `InputEdits.removeBinding`.
### Copying Code
1. `copy()` attempts to write `this.code()` to the clipboard using `navigator.clipboard.writeText()`.
2. On success, `this.toast.show(tr('status.copied'))` is called; on failure, an error is logged and `this.toast.error(tr('error.not_copied'))` is shown.

## Changing it
### Modifying Action Code Generation
1. Update the logic inside `protected readonly code()` to map a new `InputActionDefinition` type to a different script function string.
2. Ensure the new type is correctly handled by the lookup object: `{ button: 'isActionPressed', axis: 'getAxis', vector2: 'getVector2' }`.
3. Verify that the JSON stringification and replacement logic correctly handles the new action name format.
### Adding a New Binding Choice
1. Update the `BINDING_CHOICES` constant (defined in `../input-edits`) to include the new choice options for a specific action type.
2. Ensure the new choice is compatible with the `InputBinding` structure expected by `InputEdits.fresh`.
3. Update the `icon` computed property if a new visual indicator is required for the new action type.

## Contracts & pitfalls
- The component relies on `InputActionDefinition` having a `type` property that maps correctly to keys in `BINDING_CHOICES` and the internal code lookup object.
- State mutations must exclusively use methods from `InputEdits` (e.g., `InputEdits.renameAction`) passed to `this.state.set()` to maintain state integrity.
- The `copy()` method assumes `navigator.clipboard` is available and handles potential permission errors via `try...catch`.
- The `ChangeDetectionStrategy.OnPush` requires that all derived properties (`bindings`, `choices`, `active`, `code`) correctly reflect state changes propagated via `InputSettingsState`.

## Configuration
No configuration.
