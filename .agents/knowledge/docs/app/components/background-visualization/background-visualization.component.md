# BackgroundVisualizationComponent (`app/components/background-visualization/background-visualization.component.ts`)

This component is responsible for displaying a dynamic background visualization, accepting status text and a flag to control star effects.

## Look here to
- How do I change the default status message shown in the visualization?
- Where can I control whether the star visualization effect is active?
- How do I modify the component's rendering behavior?

## Not here
- Logic for rendering the actual star effects: handled in the template or SCSS.
- Logic for how `statusText` is generated: this component only displays the input.

## How it works
### Component Initialization
1. The `BackgroundVisualizationComponent` is instantiated, utilizing `ChangeDetectionStrategy.Eager`.
2. It initializes with default values: `statusText` defaults to 'SYSTEM STANDBY // AWAITING INPUT...' and `showStars` defaults to `true`.
3. The component renders its view using the template defined in `./background-visualization.component.html`.

## Changing it
### Changing the default status message
1. Modify the default value assigned to the `@Input() statusText` property within `BackgroundVisualizationComponent`.
2. Ensure the change is reflected in the consuming component's template binding if the default is not desired.

### Toggling star visualization
1. Change the default value assigned to the `@Input() showStars` property within `BackgroundVisualizationComponent`.
2. Update the binding in the parent component to override this default if necessary.

## Contracts & pitfalls
- The component relies on the parent component correctly providing or accepting the default values for `statusText` and `showStars`.
- The component uses `ChangeDetectionStrategy.Eager`, meaning input changes will trigger change detection immediately.

## Configuration
No configuration.
