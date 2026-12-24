# WaterInspector (`editor/inspectors/water-inspector/water-inspector.ts`)

This component is responsible for rendering the inspector UI for a sheet of water, managing its visual properties like waves, color, and foam.

## Look here to
- How to pass a `WaterBehaviour` object into the inspector component
- Where to find the defined sections for water settings
- How to access the translation scope for water inspector strings

## Not here
- The definition of `WaterBehaviour`: found in `omega-game-engine`.
- The structure of the water settings: defined in `./water-fields`.
- The logic for managing inspector behavior: handled by the `BehaviourPanel` ([editor/inspectors/behaviour-panel/behaviour-panel.md](/editor/inspectors/behaviour-panel/behaviour-panel.md)).

## How it works
### Component Initialization
1. The `WaterInspector` component is instantiated.
2. The `water` input property is set, which triggers the setter.
3. The setter calls `new WaterTarget(water)` to create a `WaterTarget` instance, which is stored in `this.target`.

## Changing it
### Modifying Water Behaviour Input
1. Update the `@Input({ required: true }) set water(water: WaterBehaviour)` setter in `WaterInspector`.
2. Ensure the calling component provides a valid `WaterBehaviour` instance.
3. Verify that `WaterTarget` correctly handles the input structure.

## Contracts & pitfalls
- The `water` input must be provided (`required: true`).
- The component relies on `WaterTarget` being correctly initialized from the input `WaterBehaviour`.
- The component uses `ChangeDetectionStrategy.Eager`, meaning changes are detected immediately, which affects performance considerations.

## Configuration
No configuration.
