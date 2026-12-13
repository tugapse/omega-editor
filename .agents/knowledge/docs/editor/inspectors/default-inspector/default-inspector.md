# DefaultInspector (`src/editor/inspectors/default-inspector/default-inspector.ts`)

This component acts as the primary UI container for displaying and modifying properties of a target object within the editor interface.

## Look here to
- determine which specific inspector component (e.g., color, text, boolean) should render for a given property.
- understand how changes made in any inspector component are propagated back to the target object.
- find the logic for generating a human-readable label for a property key.

## Not here
- The definition of the target object or property structure: defined by `ITargetObject` and `ITargetProperty` in [../object-inspector/object-inspector.md](/editor/inspectors/object-inspector/object-inspector.md).
- The implementation details of individual input types: handled by components like [BooleanInspector](/editor/components/inspector-components/boolean-inspector/boolean-inspector.md).
- Internationalization strings: managed by [i18n/i18n.md](/i18n/i18n.md).

## How it works
### Initialization and Property Binding
1. The component receives an `ITargetProperty` via the `@Input() item`.
2. The `label` getter determines the display name by checking `LABELS` or capitalizing the property key.
3. The component renders based on the property type (implied by the imported inspectors).
4. When a value changes in any sub-inspector, the corresponding handler (`onValueChanged`, `onVectorChanged`, etc.) is called.
5. The handler calls `_onPropertyChanged`, which updates `this.item.value` and emits the new value via the `@Output() change` event.

### Handling Specific Property Types
1. `onValueChanged` handles string, number, and boolean changes, calling `_onPropertyChanged`.
2. `onVectorChanged` handles `Vector2`, `Vector3`, or `Vector4` changes, calling `_onPropertyChanged`.
3. `onColorChanged` handles `Color` changes, calling `_onPropertyChanged`.
4. `onEnumChange` handles dropdown selection, calling `_onPropertyChanged` with the enum value.
5. `onRangeChange` handles `NumberRange` changes, calling `_onPropertyChanged`.

## Changing it
### Adding support for a new property type (e.g., Float)
1. Create a new inspector component for the type (e.g., `FloatInspector`).
2. Import the new component into `default-inspector.ts`.
3. Add the new inspector component to the `imports` array in the `@Component` decorator.
4. Implement a new handler method (e.g., `onFloatChanged`) mirroring the structure of `onValueChanged` and call `_onPropertyChanged`.

## Contracts & pitfalls
- The `ITargetProperty` input must be mutable, as the component directly sets `this.item.value`.
- The `change` output event emits a union of `string | number | boolean | NumberRange | Color`, which downstream consumers must handle appropriately.
- The `label` getter relies on the `LABELS` map for specific overrides; if a key is not in `LABELS`, it is capitalized.
- Event objects passed as values are explicitly ignored by `_onPropertyChanged`.

## Configuration
No configuration.
