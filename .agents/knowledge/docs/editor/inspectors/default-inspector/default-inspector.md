# DefaultInspector (`src/editor/inspectors/default-inspector/default-inspector.ts`)

This component is responsible for dynamically rendering the appropriate inspector control based on the type of a target object property, allowing for visual editing of object properties within the editor panel.

## Look here to
- How to change the default label displayed for an `ITargetProperty` if `labelText` is not provided?
- Where should I modify the logic to handle a new property type that requires a custom inspector component?
- How does the `DefaultInspector` communicate a value change back to the parent system?
- What is the difference between using `labelText` and relying on `item.key.capitalize()` for display?

## Not here
- The specific rendering logic for primitive types like text or boolean is handled by specialized components ([editor/inspectors/controls/text-input-inspector/text-input-inspector.md](/editor/inspectors/controls/text-input-inspector/text-input-inspector.md) and [editor/inspectors/controls/boolean-inspector/boolean-inspector.md](/editor/inspectors/controls/boolean-inspector/boolean-inspector.md)).
- The definition of the property structure itself is found in [../object-inspector/object-inspector.md](/editor/inspectors/object-inspector/object-inspector.md).
- The structure of the dropdown items is defined in [app/components/dropdown/dropdown.md](/app/components/dropdown/dropdown.md).

## How it works
### Property Value Change Flow
1. The component receives an `ITargetProperty` via the `@Input() item`.
2. When a specialized inspector calls `onValueChanged`, `onVectorChanged`, `onColorChanged`, or `onEnumChange`, the private method `_onPropertyChanged` is invoked.
3. `_onPropertyChanged` updates `this.item.value` with the new value.
4. `_onPropertyChanged` then emits the new value via the `@Output() change` event.

### Enum Change Flow
1. An external component triggers `onEnumChange(key, menuItem)`.
2. This calls `_onPropertyChanged(key, menuItem.value)`, updating the property value and emitting the change.

### Range Change Flow
1. An external component triggers `onRangeChange(item, $event)`.
2. This calls `_onPropertyChanged(item.key, $event)`, updating the property value and emitting the change.

## Changing it
### Adding support for a new primitive type (e.g., Date)
1. Implement a new inspector component for the Date type (e.g., `DateInspector`).
2. Import `DateInspector` into `DefaultInspector`'s `imports` array.
3. Add a new method signature to `DefaultInspector` (e.g., `onDateChanged`) that calls `_onPropertyChanged`.
4. Update the template (`default-inspector.html`) to conditionally render `DateInspector` when the property type matches Date.

## Contracts & pitfalls
- The `_onPropertyChanged` method assumes that any incoming `value` is not an instance of `Event` before updating `this.item.value`.
- The `change` output event emits a union type (`string | number | boolean | NumberRange | Color`), so consumers must handle all possibilities.
- The `label` getter prioritizes `labelText` if it is set; otherwise, it uses `this.item.key.capitalize()`.
- The `onValueChanged` method expects `ITargetObject` to have a `key` property accessible for use in `_onPropertyChanged`.

## Configuration
No configuration.
