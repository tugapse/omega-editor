# Toggle (`app/components/toggle/toggle.ts`)

This file defines the `Toggle` Angular component, which provides a reusable UI element to represent a boolean switch that emits an event upon state change.

## Look here to
- How do I change the initial state of the toggle component?
- Where do I connect to receive the state change event from the toggle?
- How can I modify the visual representation or behavior of the toggle component?

## Not here
- Logic for handling the actual toggling mechanism: this is handled within the component's template (`./toggle.html`).
- Styling definitions: these are located in `./toggle.scss`.

## How it works
### Initializing the Toggle
1. The `Toggle` component is instantiated.
2. It receives an initial state via the `@Input() active` property, which defaults to `false`.
3. It exposes an `@Output() change` event emitter that will fire a boolean value when the state changes.

## Changing it
### Changing the initial state
1. Modify the `@Input() active` property binding when using `<app-toggle>` in a parent template.
2. If you need to change the default value within the component itself, modify the default assignment in the class definition.

## Contracts & pitfalls
- The component relies on the parent component correctly binding to the `@Output() change` event to react to state changes.
- The component uses `ChangeDetectionStrategy.Eager`, meaning state changes will be detected immediately without explicit change detection triggers from the parent.

## Configuration
No configuration.
