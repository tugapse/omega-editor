# TerrainBrushControls (`src/editor/terrain/inspector/components/shared/terrain-brush-controls/terrain-brush-controls.ts`)

This component provides shared UI controls (sliders) for managing brush parameters like radius, strength, and hardness, emitting structured change events when values are modified.

## Look here to
- How to adjust the default values for radius, strength, or hardness when initializing the component.
- Where to modify the logic that transforms raw slider input into the final `BrushSettings` value (e.g., scaling strength/hardness).
- How to capture and react to changes in brush parameters emitted by this component.
- What the `BrushChangeEvent` structure requires for consuming components.

## Not here
- The definition of `BrushSettings` itself, which is imported from `omega-game-engine`.
- The implementation details of the range sliders, which are handled by `RangeFillDirective` ([editor/shared/directives/range-fill.directive.md](/editor/shared/directives/range-fill.directive.md)).
- The text labels used for the controls, which are sourced from `tr` ([../../../terrain-labels]).

## How it works
### Initializing and Rendering
1. The `TerrainBrushControls` component initializes with default values for `radius` (10), `strength` (0.5), and `hardness` (0.35) via `@Input()`.
2. It renders its template (`./terrain-brush-controls.html`), utilizing `RangeFillDirective` for slider functionality.
3. When a user interacts with a slider, the `onInput` method is triggered.
4. `onInput` reads the raw value from the input element, applies a specific transformation (scaling by 100 for 'radius', or dividing by 100 for other keys), and emits a `BrushChangeEvent` via `brushChange`.

## Changing it
### Adjusting Input Value Scaling
1. Locate the `onInput` method in `TerrainBrushControls`.
2. Modify the conditional logic: `const value = key === 'radius' ? raw : raw / 100;` to change how raw DOM values are normalized for specific keys.
3. Ensure any consuming component expecting the new scaling behavior is updated.

## Contracts & pitfalls
- The `onInput` method assumes the DOM element targeted by the event has a valid `value` property that can be parsed as a `Number`.
- The component relies on the `BrushSettings` interface from `omega-game-engine` to define valid keys for `keyof BrushSettings`.
- The transformation logic in `onInput` is specific: 'radius' is used directly, while other keys are divided by 100.

## Configuration
No configuration.
