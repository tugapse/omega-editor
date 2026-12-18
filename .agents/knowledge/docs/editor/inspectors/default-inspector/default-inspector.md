# DefaultInspector (`src/editor/inspectors/default-inspector/default-inspector.ts`)

This component is responsible for dynamically rendering and managing the editing interface for properties of a target object within the editor inspector panel by delegating to specific control inspectors.

## Look here to
- How do I change the label for the 'isMain' property?
- Where do I hook into the property change event to update the underlying object?
- Which inspector component handles changes for a `Vector2` or `Vector3` property?
- How is the display label determined if the property key is not explicitly defined in `LABELS`?
- What is the expected type for the `change` output event?

## Not here
- The implementation details of individual property editors (e.g., `TextInputInspector` or `ColorInspector`) are located in their respective files ([editor/inspectors/controls/text-input-inspector/text-input-inspector.md](/editor/inspectors/controls/text-input-inspector/text-input-inspector.md)).
- The definition of `ITargetProperty` and `ITargetObject` are defined in ([../object-inspector/object-inspector.md](/editor/inspectors/object-inspector/object-inspector.md)).
- The internationalization lookup is handled by ([../../../i18n/i18n.md](/i18n/i18n.md)).

## How it works
### Default Property Change Flow
1. The component receives an `ITargetProperty` via the `@Input() item`.
2. The `label` getter determines the display name using `LABELS` or by capitalizing the property key.
3. When a change occurs via `onValueChanged`, `onVectorChanged`, `onColorChanged`, `onEnumChange`, or `onRangeChange`, the private method `_onPropertyChanged` is called.
4. `_onPropertyChanged` updates `this.item.value` with the new value and emits the new value through the `@Output() change` event.

### Enum Change Flow
1. `onEnumChange` is called with the property `key` and the selected `menuItem`.
2. `_onPropertyChanged` is invoked, using the `menuItem.value` as the new value for the property key.

## Changing it
### Modifying the Label for a Specific Property
1. Update the `LABELS` constant in `default-inspector.ts` to map the property key (e.g., `'isMain'`) to the desired display string.
2. Ensure the translation key used in `tr('label.main_camera')` is correct if using internationalization.

### Implementing a New Property Type Inspector
1. Create a new inspector component (e.g., `NewTypeInspector`).
2. Import the new inspector into the `@Component` imports array of `DefaultInspector`.
3. Implement a new handler method (e.g., `onNewTypeChanged`) that calls `this._onPropertyChanged(property.key, value)` after validation.
4. Update `default-inspector.html` to conditionally render the new inspector based on the property type.

## Contracts & pitfalls
- The `change` output event emits a union of `string | number | boolean | NumberRange | Color`; ensure the emitted type matches what consumers expect.
- The `_onPropertyChanged` method assumes that if the input `value` is not an `Event`, it can be directly assigned to `this.item.value`.
- The `label` getter relies on `LABELS` for overrides; if a key is missing, it defaults to `this.item.key.capitalize()`.

## Configuration
No configuration.
