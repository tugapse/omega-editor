# AxisChecks (`editor/inspectors/physics-inspector/axis-checks/axis-checks.ts`)

This component renders a UI row allowing users to toggle checkboxes for the X, Y, and Z axes based on provided `AxisFlags`.

## Look here to
- How to modify the displayed axis labels (X, Y, Z).
- Where to handle the change event when an axis checkbox is toggled.
- How to change the component's change detection strategy.
- How to pass in the initial axis state (`AxisFlags`).

## Not here
- The definition of `AxisFlags` itself (it is imported from `omega-game-engine`).
- The implementation details of the component's template rendering logic beyond the structure shown.

## How it works
### Initializing and Rendering Axes
1. The component receives a required `label` (string) and a required `value` (`AxisFlags`) via inputs.
2. The template iterates over the protected `axes` array ('X', 'Y', 'Z').
3. For each axis, a checkbox is rendered, whose checked state is bound to the corresponding index in the input `value()` array.
4. When a checkbox is clicked, the `toggle(axis: number)` method is called.
5. `toggle` creates a copy of the current `value()`, inverts the boolean state at the given `axis` index, and emits the new state via `valueChange`.

## Changing it
### Changing the Axes to Track
1. Modify the `protected readonly axes` array within `AxisChecks`.
2. Update the template's `@for` loop to reflect any changes in the axis names or order.
3. Ensure that the input `value` (`AxisFlags`) structure remains compatible with the new number of axes if the structure changes.

## Contracts & pitfalls
- The input `value` must conform to the `AxisFlags` type expected by `omega-game-engine`.
- The component relies on the input `value` array having indices corresponding correctly to the `protected readonly axes` order ('X' -> 0, 'Y' -> 1, 'Z' -> 2).
- The component uses `ChangeDetectionStrategy.OnPush`, meaning external changes to the input `value` array will not automatically trigger a re-render unless the input object reference changes.

## Configuration
No configuration.
