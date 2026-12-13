# BooleanInspector (`editor/components/inspector-components/boolean-inspector/boolean-inspector.ts`)

This component renders a boolean input control, utilizing the `Toggle` component to allow users to interactively set a boolean state.

## Look here to
- How to pass an initial boolean state to the inspector component
- Where to emit a change event when the boolean value is toggled
- How to customize the displayed label for the boolean input

## Not here
- The implementation details of the underlying toggle switch: see [app/components/toggle/toggle.md](/app/components/toggle/toggle.md).

## How it works
### Rendering the Toggle
1. The `BooleanInspector` receives the current state via the `@Input() active: boolean`.
2. It renders the `Toggle` component, passing the `active` state as input.
3. When the user interacts with the `Toggle`, the `Toggle` component emits an event which is captured by `BooleanInspector` to trigger the `@Output() change` event, passing the new boolean value.

## Changing it
### Modifying the initial state
1. Update the value passed to the `active` `@Input()` property on the `app-boolean-inspector` selector.
2. Ensure the calling component correctly sets the initial boolean value.

### Changing the output event
1. Modify the logic within the component that consumes the `change` `@Output()` event to handle the new boolean value emitted by `BooleanInspector`.

## Contracts & pitfalls
- The `active` input defaults to `false` if not provided.
- The `label` input defaults to an empty string if not provided.
- The component relies on the `Toggle` component correctly emitting a boolean value upon user interaction.

## Configuration
No configuration.
