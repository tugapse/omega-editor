# Toggle (`app/components/toggle/toggle.ts`)

This component renders a toggle switch UI element and emits a boolean change event when its state is toggled.

## Look here to
- How to bind a boolean input to the toggle's active state
- Where to listen for the toggle state change event
- How to modify the toggle's visual appearance or behavior

## Not here
- The implementation details of the toggle's visual rendering (handled in `./toggle.html`)
- The specific styling rules for the toggle (handled in `./toggle.scss`)

## How it works
### Component Initialization
1. The `Toggle` component is initialized, configured to use `ChangeDetectionStrategy.Eager`.
2. It exposes an `@Input()` property named `active` which defaults to `false`.
3. It exposes an `@Output()` event emitter named `change` which emits a boolean value.

## Changing it
### Changing the default active state
1. Modify the default value of the `@Input() active` property from `false` to the desired initial state.

## Contracts & pitfalls
- The component relies on the consumer providing a boolean value for the `active` input.
- The `change` event must be subscribed to by the parent component to react to state changes.

## Configuration
No configuration.
