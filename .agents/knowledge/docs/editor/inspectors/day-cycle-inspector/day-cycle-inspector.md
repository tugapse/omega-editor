# DayCycleInspector (`editor/inspectors/day-cycle-inspector/day-cycle-inspector.ts`)

This component provides the inspector interface for visualizing and configuring the day cycle, including sun and moon behaviors and associated sky settings.

## Look here to
- How to inject a `SunBehaviour` into the inspector component
- Where to find the list of applicable `DaySection`s for the current day target
- How to change the component's change detection strategy
- What the `DayTarget` object encapsulates from the `SunBehaviour`

## Not here
- The definition of `SunBehaviour`: found in `omega-game-engine`.
- The structure of `DaySection`s: defined in `./day-fields`.
- The implementation details of the `BehaviourPanel`: documented in [editor/inspectors/behaviour-panel/behaviour-panel.md](/editor/inspectors/behaviour-panel/behaviour-panel.md).

## How it works
### Initialization and Input Binding
1. The component receives a `SunBehaviour` via the `sun` `@Input`.
2. The setter for `sun` initializes `this.day` as a new `DayTarget` instance using the provided `SunBehaviour`.
3. The `sections` getter filters the global `DAY_SECTIONS` array, retaining only those sections whose condition (`s.when`) is not set or evaluates to true for the current `this.day`.

## Changing it
### Modifying the available sections displayed
1. Adjust the filtering logic within the `sections` getter in `DayCycleInspector`.
2. If the filtering logic depends on external state, ensure that the state update triggers a change detection cycle on the component.

## Contracts & pitfalls
- The `sun` input must be provided (`required: true`).
- The `DayTarget` object must be correctly instantiated from `SunBehaviour` upon input change to ensure the `sections` getter returns accurate data.

## Configuration
No configuration.
