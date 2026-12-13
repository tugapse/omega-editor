# Sidebar (`editor/components/sidebar/sidebar.ts`)

This component displays the sidebar UI elements and receives the active scene object via an input binding.

## Look here to
- How do I pass the current `Scene` object into the sidebar component?
- Where is the `editor-sidebar` selector used in the application?
- How is the component configured to detect changes?

## Not here
- The internal structure or logic of the `SceneTree` component ([editor/components/sidebar/sidebar.ts]).
- The definition or behavior of the `Scene` object from `omega-game-engine`.

## How it works
### Component Initialization
1. The `Sidebar` component is instantiated, configured with `ChangeDetectionStrategy.Eager`.
2. The component receives the `Scene` object via the `@Input() scene` property.

## Changing it
### Changing the Scene Input
1. Update the `@Input() scene` property in `Sidebar` to accept an optional value if null/undefined is possible.
2. Ensure the parent component providing the `Scene` object adheres to the expected type from `omega-game-engine`.

## Contracts & pitfalls
- The `scene` input must be provided by the parent component for the sidebar to function correctly.
- The component uses `ChangeDetectionStrategy.Eager`, meaning changes will be detected immediately, which impacts performance if the component logic becomes complex.

## Configuration
No configuration.
