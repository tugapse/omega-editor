# WaterVolumeInspector (`editor/inspectors/water-inspector/water-volume-inspector.ts`)

This component renders the inspector UI specifically for a water volume behaviour, managing its settings and displaying its properties.

## Look here to
- How to modify the UI structure for water volume settings?
- Where is the `WaterVolumeBehaviour` instance bound to the inspector?
- How to change the localization keys used in this inspector?
- What defines the available setting sections for water volume?

## Not here
- The definition of `WaterVolumeBehaviour`: See `omega-game-engine`.
- The implementation details of the `BehaviourTarget`: See [editor/inspectors/settings/behaviour-target.md](/editor/inspectors/settings/behaviour-target.md).
- The implementation of the `BehaviourPanel` component: See [editor/inspectors/behaviour-panel/behaviour-panel.md](/editor/inspectors/behaviour-panel/behaviour-panel.md).

## How it works
### Initialization and Input Binding
1. The component is initialized, using `WATER_VOLUME_SECTIONS` to define its settings structure and `scoped` to retrieve localized strings.
2. The `volume` `@Input` is set, which triggers the setter.
3. The setter executes, creating a new `BehaviourTarget` instance using the provided `WaterVolumeBehaviour` and assigning it to the internal `target` property.

## Changing it
### Modifying Water Volume Settings Display
1. Update the `WATER_VOLUME_SECTIONS` array in `./water-fields` to include or remove desired settings groups.
2. Adjust the template structure in `./water-volume-inspector.html` to display the new settings.
3. Ensure the `BehaviourPanel` component correctly consumes the updated sections.

## Contracts & pitfalls
- The `volume` input must be provided (`required: true`).
- The component relies on `WaterVolumeBehaviour` from `omega-game-engine` being correctly instantiated and passed in.
- The component uses `ChangeDetectionStrategy.Eager`, meaning changes should propagate immediately without relying on zone-based change detection cycles.

## Configuration
No configuration.
