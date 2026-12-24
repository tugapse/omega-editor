# WaterTarget (`src/editor/inspectors/water-inspector/water-target.ts`)

This class extends `BehaviourTarget` to manage and apply specific water reflection settings for a water behaviour instance.

## Look here to
- How to change the default reflection color for a specific water reflection type.
- Where to modify the logic that checks if a reflection color needs updating.
- How to override the default setting behavior for the 'reflectionSource' property in the inspector.

## Not here
- The definition of `WaterBehaviour` or `WaterReflection` itself (these are imported from `omega-game-engine`).
- The base implementation of `BehaviourTarget` (which is extended from `../settings/behaviour-target`).

## How it works
### Setting reflection source
1. The `set(at, value)` method is called when an inspector property is modified.
2. If the attribute `at` is 'reflectionSource', the private `tint` method is called with the provided `WaterReflection` value.
3. Otherwise, `super.set(at, value)` is called to handle the standard property setting.
### Tinting the water
1. The private `tint(to)` method retrieves the current `reflectionColor` and `reflectionSource` from `this.behaviour`.
2. It checks if the current color is sufficiently close (within 0.005 tolerance) to the color defined for the target reflection source (`REFLECTION_COLORS[reflectionSource]`).
3. If the colors match, the water's color is set to the color defined for the target reflection (`REFLECTION_COLORS[to]`) with an intensity of 1.

## Changing it
### Changing the default reflection color for a target
1. Modify the `REFLECTION_COLORS` constant in `src/editor/inspectors/water-inspector/water-target.ts`.
2. Update the RGB array for the desired `WaterReflection` key (e.g., `color: [0.66, 0.8, 0.92]`).

## Contracts & pitfalls
- The `tint` method relies on the color comparison using a strict tolerance of 0.005.
- The `set` method assumes that if `at` is 'reflectionSource', the `value` can be cast to `WaterReflection`.
- The logic in `tint` assumes `REFLECTION_COLORS` contains valid entries for all possible `WaterReflection` states.

## Configuration
No configuration.
