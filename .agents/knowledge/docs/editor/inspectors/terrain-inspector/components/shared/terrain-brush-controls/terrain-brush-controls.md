# TerrainBrushControls (`editor/inspectors/terrain-inspector/components/shared/terrain-brush-controls/terrain-brush-controls.ts`)

This component provides shared UI controls (sliders) for brush settings like size, strength, and hardness, used across different terrain manipulation tools.

## Look here to
- How to pass in initial values for radius, strength, or hardness to the controls.
- Where to emit a change event when a user interacts with a brush setting slider.
- How to use this component in other terrain inspector parts that need brush controls.

## Not here
- The definition of `BrushSettings` itself, which is imported from `omega-game-engine`.
- The implementation details of the `RangeFillDirective` used within the template.

## How it works
### Input Handling Flow
1. The component receives `radius`, `strength`, and `hardness` via `@Input()`.
2. When an input event occurs (`onInput`), the raw string value from the HTML element is converted to a number (`raw`).
3. If the changed key is `'radius'`, the value is used directly; otherwise, it is scaled by dividing by 100.
4. A `BrushChangeEvent` containing the `key` and calculated `value` is emitted via `brushChange`.

## Changing it
### Modifying input scaling logic
1. Locate the `onInput` method in `TerrainBrushControls`.
2. Adjust the conditional logic: `const value = key === 'radius' ? raw : raw / 100;` to implement new scaling rules.
3. Ensure the consuming component correctly handles the resulting `BrushChangeEvent` structure.

## Contracts & pitfalls
- The component expects input values (`radius`, `strength`, `hardness`) to be numerical representations that can be parsed from HTML input elements.
- The `onInput` method applies a specific scaling rule: radius is used directly, while strength and hardness are divided by 100.
- The component relies on the `RangeFillDirective` being correctly configured in the template for its functionality.

## Configuration
No configuration.
