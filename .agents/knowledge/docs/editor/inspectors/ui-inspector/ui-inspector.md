# UiInspector (`editor/inspectors/ui-inspector/ui-inspector.ts`)

This component is responsible for rendering the UI inspector panel that displays and allows modification of settings for specific `EntityBehaviour` types, such as `UiBehaviour`, `UiCanvas`, and `TextBehaviour`.

## Look here to
- determine if a given `EntityBehaviour` should be displayed in the UI inspector
- find the specific UI fields associated with a behaviour's class name
- implement logic to update a behaviour's property based on user input from a specific field type (e.g., color, number, choice)
- change how the inspector title is generated for a specific behaviour class
- modify the component's change detection strategy

## Not here
- The definition of the behaviours themselves: these are provided via the `@Input() behaviour` property.
- The implementation details of individual UI field types: these are handled by directives like [ColorFieldDirective](/editor/shared/directives/color-field.directive.md) and [RangeFillDirective](/editor/shared/directives/range-fill.directive.md).
- The list of all possible UI sections: this is defined in `UI_SECTIONS` within this file.

## How it works
### Initializing the Inspector
1. The `UiInspector` component receives an `EntityBehaviour` via the `@Input() behaviour`.
2. The component checks if the behaviour is eligible using `UiInspector.shows(behaviour)`, which verifies if it is an instance of `UiBehaviour`, `UiCanvas`, or `TextBehaviour` and if its `className` exists in `UI_SECTIONS`.
3. The component retrieves the relevant fields using `this.sections`, which looks up the behaviour's `className` in `UI_SECTIONS`.
4. The component renders the UI based on these fields and the behaviour's current state, using `this.target` (which points to `this.behaviour`) for reading and writing values.

### Handling Field Updates
1. When a field is interacted with, the corresponding setter method is called (e.g., `setNumber`, `setColor`, `setChoice`).
2. These methods read the current value using `this.value(field)` and update the behaviour's property via `this.set(field, value)` or specific setters like `UiFields.setHex`.

## Changing it
### Adding support for a new behaviour type
1. Ensure the new behaviour type is an instance of `UiBehaviour`, `UiCanvas`, or `TextBehaviour`.
2. Add the new behaviour's `className` to the `UI_SECTIONS` definition within this file.
3. Define the corresponding `UiField` structure for the new behaviour within `UI_SECTIONS`.
4. If the new behaviour requires custom input handling, implement a new setter method (e.g., `setNewCustomField`) and wire it up in the template.

## Contracts & pitfalls
- The `behaviour` input must be provided (`required: true`).
- The component relies on `UI_SECTIONS` containing the correct structure for the provided `behaviour.className`.
- Setter methods assume the input event target is of the expected HTML element type (e.g., `HTMLInputElement`, `HTMLSelectElement`).
- The `target` property is a direct reference to `this.behaviour`, meaning direct mutation of the input object occurs.

## Configuration
No configuration.
