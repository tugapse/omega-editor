# BindingRow (`editor/project/input-settings/binding-row/binding-row.ts`)

This component renders a single row representing an input binding, managing its display based on the bound device and emitting changes when the binding is modified.

## Look here to
- How to update the sensitivity value for a mouse binding row.
- Where to find the list of available controller buttons or axis names for display.
- How to trigger a change event on the `BindingRow` component.
- Which parts of the binding row are responsible for displaying keyboard key icons.
- How to handle the selection of an input player slot within the binding row.

## Not here
- The definition of `InputBinding` or its structure: defined in `runtime/input-settings.ts`.
- The global translation functions: provided by `i18n/i18n.ts`.
- The specific definitions of controller axes/buttons: found in `runtime/input-settings.ts`.

## How it works
### Rendering the Binding Row
1. The `BindingRow` component receives a required `binding` input (`this.binding()`).
2. It computes display properties like `icon` based on `this.binding().device`.
3. It computes `keys` if the device is 'keyboard' by filtering `KEY_PARTS` based on the values in `this.values()`.
4. It computes `source` to determine if the binding relates to a 'stick' or an 'axis', using `CONTROLLER_STICKS` or `MOUSE_AXES` as choices.
5. The component renders its template (`./binding-row.html`) using these computed values.
6. User interactions trigger methods like `set(name, value)` which emit the `changed` output with the updated `InputBinding`.

### Handling Input Changes
1. When a setting is changed (e.g., sensitivity), the `set` method is called.
2. `set` creates a new `InputBinding` object by spreading the current binding and overriding the specified `name` with the new `value`.
3. This new binding is emitted via the `changed` output.
4. Specific setters like `setAmount` handle HTML input events to update the 'sensitivity' field, ensuring the displayed value reflects the numeric input.
5. `setPlayer` handles updating the 'slot' field, converting an empty string to `undefined` if necessary.

## Changing it
### Modifying available input types
1. Update the `CONTROLLER_AXES`, `CONTROLLER_BUTTONS`, `MOUSE_AXES`, or `MOUSE_BUTTONS` constants in `runtime/input-settings.ts`.
2. Ensure the `BindingRow` component correctly reflects these changes via its computed properties.

### Changing keyboard key representation
1. Modify the `KEY_PARTS` constant array in `binding-row.ts` to add or change keyboard mappings.
2. If the change affects how keys are identified, verify the logic in `protected press(name: string, pressed: InputBinding)` which uses `key` from `pressed`.

## Contracts & pitfalls
- The `binding` input must always be provided (`input.required<InputBinding>()`).
- The `values` computed property assumes that `this.binding()` can be cast to `Record<string, string | number | boolean | undefined>`.
- The `protected press` method assumes that if `pressed` is not a key-based input, it can be cast to `{ button: CanonicalButtonName }`.
- The `setAmount` method relies on the input element having a `valueAsNumber` property.

## Configuration
No configuration.
