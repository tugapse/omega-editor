# BooleanInspector (`editor/inspectors/controls/boolean-inspector/boolean-inspector.ts`)

This component displays and manages a boolean input field within an inspector panel, using the Toggle component to represent the state.

## Look here to
- How to display a new boolean control in an inspector panel?
- What inputs control the label and initial state of the boolean inspector?
- How to subscribe to the boolean state change event from this component?

## Not here
- The implementation details of the toggle switch itself: handled by [app/components/toggle/toggle.md](/app/components/toggle/toggle.md).
- How this component is integrated into the main inspector panel structure.

## How it works
### Rendering the Boolean Control
1. The component receives the current state via the `active` `@Input()`.
2. It renders the `Toggle` component, which visually represents the boolean state.
3. When the user interacts with the `Toggle`, the internal state change triggers the `change` `@Output()` event, emitting the new boolean value.

## Changing it
### Modifying the initial state or label
1. Update the `active` `@Input()` binding in the parent component to control the initial state.
2. Update the `label` `@Input()` binding in the parent component to change the descriptive text.

## Contracts & pitfalls
- The component relies on the `Toggle` component correctly emitting a boolean value upon user interaction.
- The `active` input defaults to `false` if not provided.
- The `change` output event is an `EventEmitter<boolean>` and must be subscribed to by the parent component to react to state changes.

## Configuration
No configuration.
