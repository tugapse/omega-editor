# InspectorSubsection (`editor/components/inspector-components/inspector-subsection/inspector-subsection.ts`)

This component provides a lightweight, collapsible sub-section structure used within inspector panels.

## Look here to
- How do I control the visibility state of an inspector panel subsection?
- Where should I pass the title and dirty status to an inspector subsection?
- How can I trigger a change in the folded state from the parent component?

## Not here
- Logic for rendering the actual content inside the subsection (handled by the parent component).
- Global state management for the entire editor inspector.

## How it works
### Initializing the component
1. The `InspectorSubsection` component initializes with default values for `title` (empty string), `folded` (false), and `dirty` (false).
2. The `toggle()` method is called, which emits the inverse of the current `folded` state via the `foldedChange` output event.

## Changing it
### Modifying the default folded state
1. Change the default value of the `@Input() folded` property from `false` to the desired initial state.
2. Ensure the parent component consuming this component is aware of the new default if it relies on the default behavior.

## Contracts & pitfalls
- The component relies on `ChangeDetectionStrategy.OnPush`, meaning inputs must be provided correctly for updates to trigger rendering.
- The `foldedChange` output must be subscribed to by the parent component to correctly manage the state of the subsection.

## Configuration
No configuration.
