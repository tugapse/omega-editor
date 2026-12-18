# DistanceCurve (`editor/inspectors/audio-inspector/distance-curve/distance-curve.ts`)

This file provides the `DistanceCurve` component and static methods to calculate the visual representation of how an emitter's volume falls off based on distance.

## Look here to
- find the SVG polyline string for a given distance rolloff curve
- configure the minimum and maximum distances for the curve visualization
- change the dimensions used for drawing the distance curve
- understand how the `rolloff` type affects the calculated gain curve

## Not here
- The definition of `AudioRolloff` or `SpatialAudio` logic: these are imported from `omega-game-engine`.
- The internationalization strings used: these are managed by `../../../../i18n/i18n`.

## How it works
### Calculating the curve points
1. The static method `DistanceCurve.curve` is called, taking `min`, `max`, and `rolloff` as input.
2. An `end` distance is calculated as the maximum of `min`, `max`, or $10^{-3}$ multiplied by $1.05$.
3. A loop iterates from $i=0$ to `STEPS` (80).
4. Inside the loop, `SpatialAudio.distanceGain` calculates the gain at a specific distance derived from $i$.
5. The coordinates are calculated: X is based on the normalized distance multiplied by `CURVE_WIDTH`, and Y is based on $(1 - \text{gain})$ multiplied by `CURVE_HEIGHT`.
6. These coordinates are pushed as strings to the `points` array.
7. The array is joined by spaces and returned as the SVG polyline string.

### Rendering the curve
1. The `DistanceCurve` component uses the `points` getter, which calls `DistanceCurve.curve` using its `@Input()` values (`min`, `max`, `rolloff`).
2. The resulting string is bound to the component's template (`./distance-curve.html`).

## Changing it
### Adjusting the curve calculation steps
1. Modify the `STEPS` constant at the top of the file to change the resolution of the curve.
2. If changing `STEPS`, the component's visual smoothness will change, requiring review of the associated HTML/CSS if visual artifacts appear.

### Modifying the curve dimensions
1. Change `CURVE_WIDTH` or `CURVE_HEIGHT` constants.
2. If these values are changed, the visual representation in `./distance-curve.html` must be checked to ensure it scales correctly within the editor panel.

## Contracts & pitfalls
- The `points` getter relies on `SpatialAudio.distanceGain` from `omega-game-engine` to provide correct gain values; changes to that external function will break the curve visualization.
- The curve calculation assumes `min` and `max` are positive numbers, as the calculation uses `Math.max(min, max, 1e-3)`.
- The component uses `ChangeDetectionStrategy.OnPush`, meaning updates to `@Input()` properties must trigger a re-render for the curve to update.

## Configuration
No configuration.
