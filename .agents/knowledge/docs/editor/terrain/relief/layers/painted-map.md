# PaintedMap (`src/editor/terrain/relief/layers/painted-map.ts`)

This file defines the `PaintedMap` class, which handles applying brush strokes to a weight map represented by a `Uint8Array` to simulate painting terrain features.

## Look here to
- How to apply a brush stroke (`MapStroke`) to an existing weight map.
- What parameters control the shape and intensity of the paint stroke (e.g., `hardness`, `rate`).
- How to implement an erase function using the `PaintedMap.paint` method.
- Where the underlying noise function for smooth shaping is located.

## Not here
- The definition of the `MapStroke` interface itself (it is defined here, but its usage context is elsewhere).
- The implementation details of the `ShapeNoise` utility (it is imported from `./shape-noise`).

## How it works
### Painting a stroke onto the map
1. Calculate the bounding box indices (`i0`, `i1`, `j0`, `j1`) based on the stroke's relative coordinates (`s.u`, `s.v`) and brush radii (`s.ru`, `s.rv`).
2. Determine the effective hardness (`inner`) by clamping `s.hardness` between 0 and 0.99.
3. Iterate through all pixels (`i`, `j`) within the calculated bounding box.
4. Calculate the distance (`d`) from the current pixel to the stroke center, normalized by the brush radii.
5. If the distance `d` is 1 or greater, the pixel is skipped.
6. Calculate the weight (`w`) using `ShapeNoise.smoothstep` based on the distance and hardness, scaled by `s.rate`.
7. Calculate the potential next value (`next`) based on whether `s.erase` is true (decaying towards 0) or false (increasing towards 255).
8. Determine the final moved value (`moved`), which handles a specific edge case where `next` equals `old` but `w > 0` (applying a minimal change if the calculated change is zero).
9. If `moved` differs from `old`, the map is updated at index `k`, and the `changed` flag is set to true.
10. The function returns `changed`.

## Changing it
### Modifying the brush application logic
1. Adjust the calculation of the bounding box indices (`i0`, `i1`, `j0`, `j1`) in `PaintedMap.paint` if the coordinate system needs adjustment.
2. Modify the distance calculation (`d`) within the inner loop if the normalization factor needs changing.
3. Alter the calculation of the next value (`next`) inside `PaintedMap.paint` to change how painting/erasing affects the `Uint8Array` values.
4. Update the logic for `moved` if the specific edge case handling needs to be changed.

## Contracts & pitfalls
- The `map` input must be a `Uint8Array` of size `size * size`.
- The function modifies the `map` in place.
- The `MapStroke` parameters (`hardness`, `rate`) are clamped or used in specific ways (e.g., `hardness` is clamped to 0.99).
- The calculation of `moved` has a specific behavior when `next === old && w > 0`, which must be preserved if the intent is to ensure a change occurs even if the calculated value is identical.

## Configuration
No configuration.
