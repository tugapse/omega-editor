# ValueField (`src/editor/shared/value-field/value-field.ts`)

This component renders an editable field that displays a particle value, allowing the user to select between constant, range, or curve-based input modes.

## Look here to
- How to change the default behavior when a numeric input is invalid.
- Where to modify the available input modes (Constant, Range, Curve, CurveRange).
- How to emit the updated `ParticleValue` when the user interacts with the field.
- Where to enforce a minimum value constraint on the input.

## Not here
- The definition of `ParticleValue` or `ParticleCurvePoint`: these are imported from `omega-game-engine`.
- The translation keys used for labels: these are managed via `i18n/i18n.md`.

## How it works
### Initialization and Input Binding
1. The `ValueField` component receives required inputs: `value` (the current `ParticleValue`), `label`, `unit`, and `step`.
2. It computes derived states: `isRange`, `isCurve`, and `hasTwoCurves` based on the `value().mode`.
3. The component exposes an output event, `changed`, which emits a new `ParticleValue` when internal state changes.

### Handling Mode Selection
1. When a user selects a mode via the UI, `setMode(typed: string)` is called.
2. This function parses the string input to a `ParticleValueMode` and calls `change()` to emit the new mode.

### Handling Numeric Input Changes
1. When a user edits the value or min field, `setNumber(key: 'value' | 'min', input: HTMLInputElement)` is called.
2. It attempts to parse the input as a finite number.
3. If finite, it updates the corresponding field in the value, ensuring the new value respects the `min` constraint if applicable.
4. If not finite, it reverts the input field's display using `shown(key)`.

### Handling Curve Input Changes
1. When curve points are modified, `setCurve(key: 'curve' | 'curveMin', points: ParticleCurvePoint[])` is called, which calls `change()` to emit the new points.

## Changing it
### Changing the numeric precision displayed
1. Modify the `shown(key: 'value' | 'min'): string` method.
2. Adjust the fixed precision in `String(Number(this.value()[key].toFixed(5)))` to change the number of decimal places shown.

### Adding a new input mode
1. Update the `modes` array within `ValueField` to include the new mode definition.
2. Update the `ParticleValueMode` enum in `omega-game-engine` (external dependency) and potentially update the logic in `isCurve` or `hasTwoCurves` if the new mode affects curve detection.

## Contracts & pitfalls
- The `value` input must always be provided (`input.required<ParticleValue>()`).
- Numeric inputs must be handled carefully: if parsing fails, the input field is reset to the last valid display using `shown()`.
- The `min` constraint is applied only during numeric updates (`setNumber`), ensuring the emitted value is never below the specified minimum.
- The `changed` output relies on the internal `change` method, which merges the old value with partial updates.

## Configuration
No configuration.
